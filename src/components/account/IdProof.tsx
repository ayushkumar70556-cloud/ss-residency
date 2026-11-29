"use client";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { BadgeCheck, Camera, IdCard, ImagePlus, Lock, X } from "lucide-react";

export type IdProofHandle = { ensure: () => Promise<string> };
type OnFile = { _id: string; idLabel: string; idNumber: string; fullName: string };

const TYPES = [
  { v: "aadhaar", l: "Aadhaar Card", ph: "12-digit Aadhaar number" },
  { v: "passport", l: "Passport", ph: "Passport number" },
  { v: "driving-licence", l: "Driving Licence", ph: "Licence number" },
  { v: "voter-id", l: "Voter ID", ph: "Voter ID number" },
  { v: "other", l: "Other Govt. ID", ph: "ID number" },
];

/** Shrinks a phone photo to ≤1600px JPEG so uploads stay small and fast. */
async function compress(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo");
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not read the photo"))), "image/jpeg", 0.82));
  } catch {
    if (file.size > 2.5 * 1024 * 1024) throw new Error("Photo is too large — please retake it");
    return file;
  }
}

function PhotoPick({ label, value, onChange, required }: { label: string; value: Blob | null; onChange: (b: Blob | null) => void; required?: boolean }) {
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => { if (!value) return setUrl(""); const u = URL.createObjectURL(value); setUrl(u); return () => URL.revokeObjectURL(u); }, [value]);
  const pick = async (f?: File) => { setErr(""); if (!f) return; try { onChange(await compress(f)); } catch (e) { setErr((e as Error).message); } };
  return (
    <div>
      <span style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{label} {required && <span className="req">*</span>}</span>
      {url ? (
        <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(18,56,43,.2)", aspectRatio: "16/10", background: "#f3efe4" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={`${label} preview`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <button type="button" onClick={() => onChange(null)} aria-label="Remove photo" style={{ position: "absolute", top: 6, right: 6, width: 30, height: 30, borderRadius: "50%", border: 0, background: "rgba(0,0,0,.6)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }}><X size={16} /></button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <label className="btn dark" style={{ minHeight: 46, padding: "0 10px", fontSize: 13, cursor: "pointer" }}>
            <Camera size={16} /> Take photo
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => pick(e.target.files?.[0])} />
          </label>
          <label className="btn line" style={{ minHeight: 46, padding: "0 10px", fontSize: 13, cursor: "pointer" }}>
            <ImagePlus size={16} /> Upload
            <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
          </label>
        </div>
      )}
      {err && <div className="err" role="alert">{err}</div>}
    </div>
  );
}

/**
 * ID proof step for room bookings. Shows the ID already on file (masked), or a small form with
 * camera capture. Call ref.ensure() before submitting the booking — it uploads if needed and returns the record id.
 */
const IdProof = forwardRef<IdProofHandle, { name?: string }>(function IdProof({ name = "" }, ref) {
  const [onFile, setOnFile] = useState<OnFile | null>(null);
  const [useNew, setUseNew] = useState(false);
  const [f, setF] = useState({ fullName: name, idType: "aadhaar", idNumber: "", address: "", city: "", state: "Kerala", pincode: "", nationality: "Indian" });
  const [front, setFront] = useState<Blob | null>(null);
  const [back, setBack] = useState<Blob | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => { fetch("/api/account/guest-id", { cache: "no-store" }).then((r) => r.json()).then((d) => setOnFile(d.record || null)).catch(() => {}); }, []);
  useEffect(() => { if (name) setF((p) => ({ ...p, fullName: p.fullName || name })); }, [name]);
  const set = (k: keyof typeof f, v: string) => { setF((p) => ({ ...p, [k]: v })); setErr(""); };
  const showForm = !onFile || useNew;
  const type = TYPES.find((t) => t.v === f.idType)!;

  useImperativeHandle(ref, () => ({
    ensure: async () => {
      if (!showForm && onFile) return onFile._id;
      const problems: string[] = [];
      if (f.fullName.trim().length < 2) problems.push("full name as on ID");
      if (f.idType === "aadhaar" ? f.idNumber.replace(/\D/g, "").length !== 12 : f.idNumber.trim().length < 4) problems.push(f.idType === "aadhaar" ? "12-digit Aadhaar number" : "ID number");
      if (f.address.trim().length < 5) problems.push("address");
      if (!front) problems.push("photo of the ID (front)");
      if (problems.length) {
        const m = `Please add your ${problems.join(", ")}.`;
        setErr(m);
        document.getElementById("idproof")?.scrollIntoView({ behavior: "smooth", block: "center" });
        throw new Error(m);
      }
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      fd.append("idFront", front!, "id-front.jpg");
      if (back) fd.append("idBack", back, "id-back.jpg");
      const r = await fetch("/api/account/guest-id", { method: "POST", body: fd });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error || "Could not upload the ID"); throw new Error(d.error || "Could not upload the ID"); }
      setOnFile(d.record); setUseNew(false); setFront(null); setBack(null);
      return d.record._id as string;
    },
  }));

  const box: React.CSSProperties = { gridColumn: "1 / -1", border: "1px solid rgba(197,164,109,.45)", background: "rgba(197,164,109,.08)", borderRadius: 14, padding: "16px 16px 14px" };
  return (
    <div id="idproof" style={box}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, color: "var(--ink)", fontSize: 15 }}><IdCard size={18} /> Guest ID proof <span className="req">*</span></div>
      <p style={{ margin: "4px 0 12px", fontSize: 12.5, color: "var(--mu)", display: "flex", gap: 6, alignItems: "flex-start" }}><Lock size={13} style={{ flex: "none", marginTop: 3 }} /> Required by law for guest stays. Only the property owner can see it. For Aadhaar we keep just the last 4 digits.</p>

      {!showForm && onFile ? (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, justifyContent: "space-between", background: "#fff", borderRadius: 10, padding: "10px 12px" }}>
          <span style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}><BadgeCheck size={18} color="#1b7a43" /> <b>{onFile.idLabel}</b> {onFile.idNumber} · {onFile.fullName}</span>
          <button type="button" className="ulink" onClick={() => setUseNew(true)} style={{ background: "none", border: 0, cursor: "pointer" }}>Use a different ID</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
          <div><label htmlFor="id-type">ID type</label><select id="id-type" className="fld" value={f.idType} onChange={(e) => set("idType", e.target.value)}>{TYPES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}</select></div>
          <div><label htmlFor="id-no">{type.l} number <span className="req">*</span></label><input id="id-no" className="fld" inputMode={f.idType === "aadhaar" ? "numeric" : "text"} autoComplete="off" placeholder={type.ph} value={f.idNumber} onChange={(e) => set("idNumber", e.target.value)} /></div>
          <div><label htmlFor="id-name">Name as on ID <span className="req">*</span></label><input id="id-name" className="fld" autoComplete="name" value={f.fullName} onChange={(e) => set("fullName", e.target.value)} /></div>
          <div><label htmlFor="id-nat">Nationality</label><input id="id-nat" className="fld" value={f.nationality} onChange={(e) => set("nationality", e.target.value)} /></div>
          <div style={{ gridColumn: "1 / -1" }}><label htmlFor="id-addr">Address <span className="req">*</span></label><input id="id-addr" className="fld" autoComplete="street-address" placeholder="House name / street / area" value={f.address} onChange={(e) => set("address", e.target.value)} /></div>
          <div><label htmlFor="id-city">City</label><input id="id-city" className="fld" autoComplete="address-level2" value={f.city} onChange={(e) => set("city", e.target.value)} /></div>
          <div><label htmlFor="id-state">State</label><input id="id-state" className="fld" autoComplete="address-level1" value={f.state} onChange={(e) => set("state", e.target.value)} /></div>
          <div><label htmlFor="id-pin">PIN code</label><input id="id-pin" className="fld" inputMode="numeric" autoComplete="postal-code" value={f.pincode} onChange={(e) => set("pincode", e.target.value)} /></div>
          <div style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
            <PhotoPick label="ID photo — front" value={front} onChange={setFront} required />
            <PhotoPick label="ID photo — back (optional)" value={back} onChange={setBack} />
          </div>
          {onFile && <button type="button" className="ulink" onClick={() => setUseNew(false)} style={{ background: "none", border: 0, cursor: "pointer", justifySelf: "start" }}>Use my saved ID instead</button>}
        </div>
      )}
      {err && <div className="err" role="alert" style={{ marginTop: 10 }}>{err}</div>}
    </div>
  );
});
export default IdProof;
