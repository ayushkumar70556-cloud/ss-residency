"use client";
import { shrink } from "@/components/admin/ImagePicker";
import { useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast, api, useAdminList } from "@/components/admin/ui";
import { DEFAULT_AMENITIES } from "@/config/site";

type Room = { _id?: string; slug: string; name: string; shortDescription: string; description: string; capacity: string; amenities: string[]; price: number | null; images: { src: string; alt: string }[]; published: boolean; verified: boolean; order: number };
const blank: Room = { slug: "", name: "", shortDescription: "", description: "", capacity: "", amenities: [], price: null, images: [], published: false, verified: false, order: 0 };

export default function Accommodations() {
  const { items, loading, error, reload } = useAdminList<Room>("/api/admin/accommodations");
  const [edit, setEdit] = useState<Room | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  const save = async () => {
    if (!edit) return;
    setSaving(true);
    try {
      const { _id, ...body } = edit;
      await api(_id ? `/api/admin/accommodations/${_id}` : "/api/admin/accommodations", _id ? "PUT" : "POST", body);
      setEdit(null); reload(); setToast({ msg: "Accommodation saved", type: "ok" });
    } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); } finally { setSaving(false); }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this accommodation listing?")) return;
    try { await api(`/api/admin/accommodations/${id}`, "DELETE"); reload(); } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };
  const upload = async (file: File) => {
    const fd = new FormData(); fd.append("file", await shrink(file));
    try {
      const { src } = await api("/api/admin/upload", "POST", fd);
      setEdit((r) => r && { ...r, images: [...r.images, { src, alt: `${r.name || "Room"} at SS Residency` }] });
    } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };
  const set = <K extends keyof Room>(k: K, v: Room[K]) => setEdit((r) => r && { ...r, [k]: v });

  return (
    <>
      <PageTitle title="Accommodation" sub="Only listings marked Published AND Owner-verified appear on the live site (demo mode shows unverified ones with a notice)."
        action={<button onClick={() => setEdit({ ...blank, order: items.length + 1 })} className="btn-forest"><Plus className="h-4 w-4" /> Add listing</button>} />
      <ErrorBox msg={error} />
      {loading ? <Loading /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((r) => (
            <Card key={r._id} className="flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.images[0] && <img src={r.images[0].src} alt="" className="h-24 w-28 shrink-0 object-cover" />}
              <div className="min-w-0 flex-1">
                <h3 className="text-2xl text-forest">{r.name}</h3>
                <p className="text-sm text-charcoal-500">{r.price ? `₹${r.price}/night` : "Contact for Pricing"} · {r.capacity || "capacity not set"}</p>
                <p className="mt-1 text-xs">{r.published ? "✓ Published" : "Hidden"} · {r.verified ? "✓ Owner-verified" : "Not verified"}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setEdit(r)} className="flex items-center gap-1 border border-charcoal/15 px-3 py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                  <button onClick={() => remove(r._id!)} className="flex items-center gap-1 px-3 py-1.5 text-xs text-red-700"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </div>
              </div>
            </Card>
          ))}
          {!items.length && (
            <Card>
              <p className="text-sm text-charcoal-500">No listings in the database yet — the website is showing the 3 demo stays. Import them to edit names, photos and rates here.</p>
              <button className="btn-forest mt-4" onClick={async () => { try { const d = await api("/api/admin/import-demo", "POST"); setToast({ msg: `Imported ${d.added} listing(s)`, type: "ok" }); reload(); } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); } }}>Import demo stays</button>
            </Card>
          )}
        </div>
      )}

      {edit && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/60 p-4">
          <div className="my-8 w-full max-w-2xl bg-white p-6 md:p-8">
            <div className="mb-6 flex justify-between"><h2 className="text-3xl text-forest">{edit._id ? "Edit" : "New"} accommodation</h2><button onClick={() => setEdit(null)} aria-label="Close"><X /></button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Name</label><input className="field" value={edit.name} onChange={(e) => set("name", e.target.value)} /></div>
              <div><label className="label">URL slug</label><input className="field" value={edit.slug} placeholder="deluxe-room" onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} /></div>
              <div><label className="label">Guest capacity</label><input className="field" value={edit.capacity} placeholder="Up to 3 guests" onChange={(e) => set("capacity", e.target.value)} /></div>
              <div><label className="label">Price / night (₹, empty = Contact for Pricing)</label><input type="number" min={0} className="field" value={edit.price ?? ""} onChange={(e) => set("price", e.target.value ? Number(e.target.value) : null)} /></div>
              <div className="sm:col-span-2"><label className="label">Short description</label><input className="field" value={edit.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></div>
              <div className="sm:col-span-2"><label className="label">Full description</label><textarea rows={5} className="field py-3" value={edit.description} onChange={(e) => set("description", e.target.value)} /></div>
              <div className="sm:col-span-2">
                <label className="label">Amenities</label>
                <div className="flex flex-wrap gap-2">
                  {DEFAULT_AMENITIES.map((a) => {
                    const on = edit.amenities.includes(a.key);
                    return <button type="button" key={a.key} onClick={() => set("amenities", on ? edit.amenities.filter((x) => x !== a.key) : [...edit.amenities, a.key])} className={`px-3 py-1.5 text-xs ${on ? "bg-forest text-ivory" : "border border-charcoal/15"}`}>{a.label}</button>;
                  })}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Photos</label>
                <div className="flex flex-wrap gap-3">
                  {edit.images.map((im, i) => (
                    <div key={i} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={im.src} alt="" className="h-20 w-24 object-cover" />
                      <button onClick={() => set("images", edit.images.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 rounded-full bg-red-700 p-1 text-white" aria-label="Remove photo"><X className="h-3 w-3" /></button>
                      <input className="mt-1 w-24 border px-1 text-[10px]" value={im.alt} onChange={(e) => set("images", edit.images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} aria-label="Alt text" />
                    </div>
                  ))}
                  <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center border border-dashed border-charcoal/30 text-xs text-charcoal-500">
                    <Upload className="h-4 w-4" /> Upload
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" multiple className="hidden" onChange={async (e) => { const files = Array.from(e.target.files || []); for (const f of files) await upload(f); e.target.value = ""; }} />
                  </label>
                </div>
              </div>
              <div><label className="label">Display order</label><input type="number" className="field" value={edit.order} onChange={(e) => set("order", Number(e.target.value))} /></div>
              <div className="flex flex-col justify-end gap-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={edit.published} onChange={(e) => set("published", e.target.checked)} /> Published</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={edit.verified} onChange={(e) => set("verified", e.target.checked)} /> Details verified by owner</label>
              </div>
            </div>
            <div className="mt-8 flex justify-end gap-3"><button onClick={() => setEdit(null)} className="btn-outline">Cancel</button><button onClick={save} disabled={saving} className="btn-forest">{saving ? "Saving…" : "Save"}</button></div>
          </div>
        </div>
      )}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
