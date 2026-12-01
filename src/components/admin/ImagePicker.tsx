"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { ImagePlus, Loader2, RotateCcw, Trash2 } from "lucide-react";

export type Img = { src: string; alt: string };

/** Resize big phone/camera photos in the browser (≤2400px, JPEG ~85%) so they upload fast and stay under 4 MB. */
export async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose a photo (JPG, PNG or WebP)");
  if (file.size < 1.2 * 1024 * 1024 && file.type !== "image/heic") return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not read the photo"))), "image/jpeg", 0.85));
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export async function uploadImage(file: File): Promise<string> {
  const f = await shrink(file);
  const fd = new FormData();
  fd.append("file", f);
  const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Upload failed");
  return d.src as string;
}

/** One replaceable picture: preview, upload/replace, optional reset to default, description for Google & screen readers. */
export default function ImagePicker({ value, onChange, def, label, aspect = "16/10", allowRemove }: { value?: Img | null; onChange: (v: Img | null) => void; def?: Img; label?: string; aspect?: string; allowRemove?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const cur = value?.src ? value : null;
  const pick = async (file?: File) => {
    if (!file) return;
    setErr(""); setBusy(true);
    try { onChange({ src: await uploadImage(file), alt: cur?.alt || def?.alt?.replace(/^Representative image: /, "") || label || "" }); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div>
      {label && <p className="mb-1.5 text-sm font-semibold">{label}</p>}
      <div className="relative overflow-hidden rounded-xl border border-charcoal/10 bg-[#eee6d3]" style={{ aspectRatio: aspect }}>
        {cur ? <img src={cur.src} alt={cur.alt} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-charcoal-500">No photo</div>}
        {busy && <div className="absolute inset-0 grid place-items-center bg-black/40 text-white"><Loader2 className="h-6 w-6 animate-spin" /></div>}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-xs font-semibold text-ivory ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <ImagePlus className="h-3.5 w-3.5" /> {cur ? "Change photo" : "Add photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {def && cur?.src !== def.src && <button type="button" onClick={() => onChange({ ...def })} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-charcoal-500 hover:bg-black/5"><RotateCcw className="h-3.5 w-3.5" /> Default</button>}
        {allowRemove && cur && <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /> Remove</button>}
      </div>
      {cur && <input className="mt-2 w-full rounded-lg border border-charcoal/15 bg-white px-2.5 py-1.5 text-xs" placeholder="Short description of the photo" value={cur.alt} onChange={(e) => onChange({ ...cur, alt: e.target.value })} aria-label="Photo description" />}
      {err && <p className="mt-1 text-xs font-semibold text-red-700">{err}</p>}
    </div>
  );
}
