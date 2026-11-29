"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Camera, IdCard, ImagePlus, MapPin, Pencil, Phone, Plus, Search, Trash2, UserRound, X } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast } from "@/components/admin/ui";

type G = {
  _id: string; fullName: string; phone?: string; email?: string; address?: string; city?: string; state?: string; pincode?: string; nationality?: string;
  idType: string; idNumber?: string; idFront?: string; idBack?: string; checkIn?: string; checkOut?: string; room?: string; adults?: number; children?: number;
  notes?: string; addedBy?: string; enquiry?: string; createdAt: string;
};
const ID_LABEL: Record<string, string> = { aadhaar: "Aadhaar", passport: "Passport", "driving-licence": "Driving Licence", "voter-id": "Voter ID", other: "Other ID" };
const d = (s?: string) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const iso = (s?: string) => (s ? new Date(s).toISOString().slice(0, 10) : "");
const blank = { fullName: "", phone: "", email: "", address: "", city: "", state: "Kerala", pincode: "", nationality: "Indian", idType: "aadhaar", idNumber: "", checkIn: "", checkOut: "", room: "", adults: "1", children: "0", notes: "" };
const photo = (id?: string) => (id ? `/api/admin/id-photo/${id}` : "");

function Viewer({ src, onClose }: { src: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4" onClick={onClose} role="dialog" aria-label="ID photo">
      <button onClick={onClose} className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white" aria-label="Close"><X /></button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="ID document" className="max-h-[88vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
    </div>
  );
}

function FileBtn({ label, file, onFile }: { label: string; file: File | null; onFile: (f: File | null) => void }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-charcoal-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-forest px-3 py-2 text-sm font-semibold text-ivory"><Camera className="h-4 w-4" /> Camera<input type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0] || null)} /></label>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-charcoal/20 bg-white px-3 py-2 text-sm font-semibold"><ImagePlus className="h-4 w-4" /> Upload<input type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0] || null)} /></label>
        {file && <span className="self-center text-xs text-emerald-700">✓ {file.name.slice(0, 24)}</span>}
      </div>
    </div>
  );
}

function Editor({ item, onClose, onSaved }: { item: G | null; onClose: () => void; onSaved: (g: G) => void }) {
  const [f, setF] = useState<Record<string, string>>(item ? { ...blank, ...Object.fromEntries(Object.entries(item).map(([k, v]) => [k, v == null ? "" : String(v)])), checkIn: iso(item.checkIn), checkOut: iso(item.checkOut) } : blank);
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    const fd = new FormData();
    Object.keys(blank).forEach((k) => fd.append(k, f[k] ?? ""));
    if (front) fd.append("idFront", front);
    if (back) fd.append("idBack", back);
    try {
      const r = await fetch(item ? `/api/admin/guests/${item._id}` : "/api/admin/guests", { method: item ? "PUT" : "POST", body: fd });
      const dd = await r.json();
      if (!r.ok) throw new Error(dd.error || "Could not save");
      onSaved(dd.item);
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  const inp = (k: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label className="label">{label}</label><input className="field" value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} {...props} /></div>
  );
  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/50 p-3 sm:p-6" role="dialog" aria-modal="true">
      <form onSubmit={save} className="mx-auto max-w-3xl rounded-2xl bg-[#FBF8F1] p-5 shadow-2xl sm:p-7">
        <div className="mb-4 flex items-center justify-between"><h2 className="font-sans text-xl font-bold">{item ? "Edit guest" : "Add guest"}</h2><button type="button" onClick={onClose} aria-label="Close"><X /></button></div>
        <div className="grid gap-4 sm:grid-cols-2">
          {inp("fullName", "Full name (as on ID) *", { required: true })}
          {inp("phone", "Phone", { type: "tel" })}
          {inp("email", "Email", { type: "email" })}
          {inp("nationality", "Nationality")}
          <div className="sm:col-span-2">{inp("address", "Address *", { required: true })}</div>
          {inp("city", "City")}{inp("state", "State")}{inp("pincode", "PIN code", { inputMode: "numeric" })}
          <div><label className="label">ID type *</label><select className="field" value={f.idType} onChange={(e) => set("idType", e.target.value)}>{Object.entries(ID_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          {inp("idNumber", f.idType === "aadhaar" ? "Aadhaar number (only last 4 digits are kept)" : "ID number", { autoComplete: "off" })}
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
            <FileBtn label={item?.idFront ? "Replace ID photo — front" : "ID photo — front"} file={front} onFile={setFront} />
            <FileBtn label={item?.idBack ? "Replace ID photo — back" : "ID photo — back (optional)"} file={back} onFile={setBack} />
          </div>
          {inp("checkIn", "Check-in", { type: "date" })}{inp("checkOut", "Check-out", { type: "date" })}
          {inp("room", "Room")}
          <div className="grid grid-cols-2 gap-3">{inp("adults", "Adults", { type: "number", min: 0 })}{inp("children", "Children", { type: "number", min: 0 })}</div>
          <div className="sm:col-span-2"><label className="label">Notes</label><textarea className="field py-2" rows={2} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></div>
        </div>
        {err && <p className="mt-3 text-sm text-red-700">{err}</p>}
        <div className="mt-5 flex gap-3"><button disabled={busy} className="btn-forest">{busy ? "Saving…" : "Save guest"}</button><button type="button" onClick={onClose} className="rounded-xl px-4 text-sm">Cancel</button></div>
      </form>
    </div>
  );
}

function Inner() {
  const params = useSearchParams();
  const [items, setItems] = useState<G[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState(params.get("q") || "");
  const [view, setView] = useState("");
  const [edit, setEdit] = useState<G | null | "new">(null);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });
  const load = (query = q) => fetch(`/api/admin/guests?q=${encodeURIComponent(query)}`, { cache: "no-store" }).then((r) => r.json()).then((dd) => (dd.items ? setItems(dd.items) : setError(dd.error || "Could not load"))).catch((e) => setError(e.message));
  useEffect(() => { load(params.get("q") || ""); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (g: G) => {
    if (!confirm(`Delete ${g.fullName}'s record and ID photos permanently? This cannot be undone.`)) return;
    const r = await fetch(`/api/admin/guests/${g._id}`, { method: "DELETE" });
    if (r.ok) { setItems((l) => (l || []).filter((x) => x._id !== g._id)); setToast({ msg: "Deleted", type: "ok" }); } else setToast({ msg: "Could not delete", type: "err" });
  };

  return (
    <>
      <PageTitle title="Guest Register" sub="ID proof and address of every guest. Only you can see this. Guests add their ID when they book a room; you can also add walk-in guests." action={
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/users" className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-semibold"><UserRound className="h-4 w-4" /> Website accounts</Link>
          <button onClick={() => setEdit("new")} className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory"><Plus className="h-4 w-4" /> Add guest</button>
        </div>
      } />
      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="mb-5 flex max-w-xl items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2">
        <Search className="h-4 w-4 text-charcoal-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, city, room or last 4 ID digits…" className="w-full bg-transparent py-1 text-sm focus:outline-none" />
        <button className="rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-ivory">Search</button>
      </form>
      <ErrorBox msg={error} />
      {!items ? <Loading /> : items.length === 0 ? (
        <Card><p className="text-sm text-charcoal-500">No guests yet. When a guest books a room with their ID, they appear here.</p></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((g) => (
            <Card key={g._id} className="!p-4">
              <div className="flex gap-4">
                <div className="flex shrink-0 flex-col gap-2">
                  {[g.idFront, g.idBack].filter(Boolean).map((p, i) => (
                    <button key={i} onClick={() => setView(photo(p))} className="h-20 w-28 overflow-hidden rounded-lg border border-charcoal/10 bg-[#eee6d3]" aria-label={`View ID ${i ? "back" : "front"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo(p)} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </button>
                  ))}
                  {!g.idFront && <div className="grid h-20 w-28 place-items-center rounded-lg border border-dashed border-charcoal/20 text-center text-[11px] text-charcoal-500"><IdCard className="h-5 w-5" />No photo</div>}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-base font-bold">{g.fullName}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${g.addedBy === "owner" ? "bg-slate-100 text-slate-700" : "bg-emerald-100 text-emerald-800"}`}>{g.addedBy === "owner" ? "Added by you" : "From booking"}</span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5"><IdCard className="h-3.5 w-3.5 text-gold-dark" /><b>{ID_LABEL[g.idType]}</b> {g.idNumber || "—"}</p>
                  <p className="mt-0.5 flex items-start gap-1.5 text-charcoal-700"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" /><span>{[g.address, g.city, g.state, g.pincode].filter(Boolean).join(", ") || "—"} · {g.nationality || "—"}</span></p>
                  {g.phone && <a href={`tel:${g.phone}`} className="mt-0.5 flex items-center gap-1.5 text-forest"><Phone className="h-3.5 w-3.5" />{g.phone}</a>}
                  <p className="mt-1 text-xs text-charcoal-500">Stay: {d(g.checkIn)} → {d(g.checkOut)}{g.room && g.room !== "No preference" ? ` · ${g.room}` : ""}{g.adults ? ` · ${g.adults} adult${g.adults > 1 ? "s" : ""}` : ""}{g.children ? `, ${g.children} child` : ""}</p>
                  {g.notes && <p className="mt-1 rounded-lg bg-ivory px-2 py-1 text-xs">{g.notes}</p>}
                  <div className="mt-2 flex gap-3 text-xs">
                    <button onClick={() => setEdit(g)} className="flex items-center gap-1 font-semibold text-forest"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                    <button onClick={() => remove(g)} className="flex items-center gap-1 text-red-700"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      {view && <Viewer src={view} onClose={() => setView("")} />}
      {edit && <Editor item={edit === "new" ? null : edit} onClose={() => setEdit(null)} onSaved={(g) => { setEdit(null); setItems((l) => { const list = l || []; return list.some((x) => x._id === g._id) ? list.map((x) => (x._id === g._id ? g : x)) : [g, ...list]; }); setToast({ msg: "Saved", type: "ok" }); }} />}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}

export default function GuestsPage() {
  return <Suspense fallback={<Loading />}><Inner /></Suspense>;
}
