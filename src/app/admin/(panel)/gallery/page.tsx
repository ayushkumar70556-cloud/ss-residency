"use client";
import { shrink } from "@/components/admin/ImagePicker";
import { useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast, api, useAdminList } from "@/components/admin/ui";

type G = { _id: string; src: string; alt: string; category: string; representative: boolean };

export default function GalleryAdmin() {
  const { items, setItems, loading, error } = useAdminList<G>("/api/admin/gallery");
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [category, setCategory] = useState("exterior");
  const [rep, setRep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setToast({ msg: "Choose an image", type: "err" });
    setBusy(true);
    const fd = new FormData();
    fd.append("file", await shrink(file)); fd.append("alt", alt); fd.append("category", category); fd.append("representative", String(rep));
    try {
      const { item } = await api("/api/admin/gallery", "POST", fd);
      setItems((l) => [item, ...l]); setFile(null); setAlt(""); (e.target as HTMLFormElement).reset();
      setToast({ msg: "Photo uploaded", type: "ok" });
    } catch (err) { setToast({ msg: (err as Error).message, type: "err" }); } finally { setBusy(false); }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this photo?")) return;
    try { await api(`/api/admin/gallery/${id}`, "DELETE"); setItems((l) => l.filter((x) => x._id !== id)); } catch (err) { setToast({ msg: (err as Error).message, type: "err" }); }
  };

  return (
    <>
      <PageTitle title="Gallery" sub="Upload authentic property photographs. Once any photo is uploaded, the gallery uses database photos instead of demo images." />
      <Card className="mb-6">
        <form onSubmit={upload} className="grid gap-4 md:grid-cols-[1.2fr_1.5fr_1fr_auto_auto] md:items-end">
          <div><label className="label">Image (JPG/PNG/WebP, max 8MB)</label><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="text-sm" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
          <div><label className="label">Alt text (describe the photo)</label><input className="field" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Front view of SS Residency at dusk" required minLength={3} /></div>
          <div><label className="label">Category</label><select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>{["exterior", "bedrooms", "interiors", "surroundings"].map((c) => <option key={c}>{c}</option>)}</select></div>
          <label className="flex min-h-[48px] items-center gap-2 text-sm"><input type="checkbox" checked={rep} onChange={(e) => setRep(e.target.checked)} /> Stock/representative</label>
          <button className="btn-forest" disabled={busy}><Upload className="h-4 w-4" /> {busy ? "Uploading…" : "Upload"}</button>
        </form>
      </Card>
      <ErrorBox msg={error} />
      {loading ? <Loading /> : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((g) => (
            <div key={g._id} className="group relative bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt={g.alt} className="aspect-[4/3] w-full object-cover" />
              <div className="p-2 text-xs"><p className="truncate">{g.alt}</p><p className="text-charcoal-500">{g.category}{g.representative ? " · representative" : ""}</p></div>
              <button onClick={() => remove(g._id)} className="absolute right-2 top-2 bg-white/90 p-2 text-red-700" aria-label="Delete photo"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {!items.length && <p className="col-span-full text-sm text-charcoal-500">No uploaded photos yet — the site is showing representative images.</p>}
        </div>
      )}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
