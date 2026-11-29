"use client";
import { useState } from "react";
import { Plus, Star, Trash2 } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast, api, useAdminList } from "@/components/admin/ui";

type R = { _id: string; name: string; text: string; rating: number; photo?: string; source?: string; published: boolean };
const blank = { name: "", text: "", rating: 5, source: "", photo: "", published: false };

export default function Reviews() {
  const { items, setItems, loading, error } = useAdminList<R>("/api/admin/reviews");
  const [f, setF] = useState(blank);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    try { const { item } = await api("/api/admin/reviews", "POST", f); setItems((l) => [item, ...l]); setF(blank); setToast({ msg: "Review added", type: "ok" }); }
    catch (err) { setToast({ msg: (err as Error).message, type: "err" }); }
  };
  const toggle = async (r: R) => {
    try { const { item } = await api(`/api/admin/reviews/${r._id}`, "PUT", { published: !r.published }); setItems((l) => l.map((x) => (x._id === r._id ? item : x))); }
    catch (err) { setToast({ msg: (err as Error).message, type: "err" }); }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try { await api(`/api/admin/reviews/${id}`, "DELETE"); setItems((l) => l.filter((x) => x._id !== id)); } catch (err) { setToast({ msg: (err as Error).message, type: "err" }); }
  };

  return (
    <>
      <PageTitle title="Guest Reviews" sub="Add ONLY genuine reviews from real guests (e.g. copied with permission from Google/WhatsApp). The testimonials section stays hidden until at least one review is published." />
      <Card className="mb-6">
        <form onSubmit={add} className="grid gap-4 md:grid-cols-4">
          <div><label className="label">Guest name</label><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required minLength={2} /></div>
          <div><label className="label">Rating</label><select className="field" value={f.rating} onChange={(e) => setF({ ...f, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></div>
          <div className="md:col-span-2"><label className="label">Source (for your records)</label><input className="field" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} placeholder="Google review, March 2026" /></div>
          <div className="md:col-span-4"><label className="label">Review text</label><textarea rows={3} className="field py-3" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} required minLength={10} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Publish now</label>
          <div className="md:col-span-3 md:text-right"><button className="btn-forest"><Plus className="h-4 w-4" /> Add review</button></div>
        </form>
      </Card>
      <ErrorBox msg={error} />
      {loading ? <Loading /> : (
        <div className="space-y-3">
          {items.map((r) => (
            <Card key={r._id} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="flex items-center gap-2 font-semibold">{r.name} <span className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />)}</span></p>
                <p className="mt-1 text-sm text-charcoal-500">{r.text}</p>
                {r.source && <p className="mt-1 text-xs text-charcoal-500">Source: {r.source}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                <button onClick={() => toggle(r)} className={`px-3 py-1.5 text-xs ${r.published ? "bg-forest text-ivory" : "border border-charcoal/15"}`}>{r.published ? "Published" : "Hidden"}</button>
                <button onClick={() => remove(r._id)} className="p-2 text-red-700" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </Card>
          ))}
          {!items.length && <p className="text-sm text-charcoal-500">No reviews yet.</p>}
        </div>
      )}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
