"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast, api } from "@/components/admin/ui";
import ImagePicker, { type Img } from "./ImagePicker";
import { ICON_NAMES, ServiceIcon } from "@/components/services/ServiceIcon";

type Field =
  | { k: string; label: string; type: "text" | "textarea"; placeholder?: string; full?: boolean; help?: string }
  | { k: string; label: string; type: "lines"; help?: string }
  | { k: string; label: string; type: "icon" }
  | { k: string; label: string; type: "image"; aspect?: string }
  | { k: string; label: string; type: "check"; help?: string };

type Item = Record<string, unknown> & { _id?: string; slug: string; title: string; published: boolean; order: number; image?: Img | null; icon?: string };

const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export default function ContentManager({ api: base, title, sub, noun, fields, blank, subtitleKey, viewHref }: {
  api: string; title: string; sub: string; noun: string; fields: Field[]; blank: Item; subtitleKey: string; viewHref: (slug: string) => string;
}) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [edit, setEdit] = useState<Item | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  const load = () => api(base, "GET").then((d) => setItems(d.items)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const body = (x: Item) => {
    const o: Record<string, unknown> = {};
    for (const k of ["slug", "title", "published", "order", ...fields.map((f) => f.k)]) o[k] = x[k];
    if (!o.image || !(o.image as Img).src) o.image = null;
    return o;
  };
  const save = async () => {
    if (!edit) return;
    setSaving(true);
    try {
      const d = await api(isNew ? base : `${base}/${edit._id}`, isNew ? "POST" : "PUT", body(edit));
      setItems((l) => (isNew ? [...(l || []), d.item] : (l || []).map((x) => (x._id === d.item._id ? d.item : x))));
      setEdit(null);
      setToast({ msg: "Saved — website updated", type: "ok" });
    } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); } finally { setSaving(false); }
  };
  const quick = async (x: Item, patch: Partial<Item>) => {
    try {
      const d = await api(`${base}/${x._id}`, "PUT", body({ ...x, ...patch }));
      setItems((l) => (l || []).map((y) => (y._id === x._id ? d.item : y)));
    } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };
  const move = async (i: number, dir: -1 | 1) => {
    if (!items) return;
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const a = items[i], b = items[j];
    const list = [...items]; list[i] = b; list[j] = a;
    setItems(list);
    await Promise.all([quick(a, { order: j }), quick(b, { order: i })]);
  };
  const remove = async (x: Item) => {
    if (!confirm(`Delete “${x.title}” permanently? It will disappear from the website.`)) return;
    try { await api(`${base}/${x._id}`, "DELETE"); setItems((l) => (l || []).filter((y) => y._id !== x._id)); } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };
  const set = (k: string, v: unknown) => setEdit((e) => (e ? { ...e, [k]: v } : e));

  return (
    <>
      <PageTitle title={title} sub={sub} action={<button onClick={() => { setIsNew(true); setEdit({ ...blank, order: items?.length || 0 }); }} className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory"><Plus className="h-4 w-4" /> Add {noun}</button>} />
      <ErrorBox msg={error} />
      {!items ? <Loading /> : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {items.map((x, i) => (
            <Card key={x._id} className={`!p-0 overflow-hidden ${x.published ? "" : "opacity-60"}`}>
              <div className="relative aspect-[16/9] bg-[#eee6d3]">
                {x.image?.src ? <img src={x.image.src} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-forest/50"><ServiceIcon name={String(x.icon || "Sparkles")} size={56} /></div>}
                {!x.published && <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">Hidden</span>}
              </div>
              <div className="p-4">
                <div className="flex items-start gap-2">
                  {x.icon ? <ServiceIcon name={String(x.icon)} size={20} className="mt-0.5 shrink-0 text-forest" /> : null}
                  <div className="min-w-0 flex-1"><p className="truncate font-bold">{x.title}</p><p className="truncate text-xs text-charcoal-500">{String(x[subtitleKey] || "")}</p></div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1">
                  <button onClick={() => { setIsNew(false); setEdit({ ...x }); }} className="inline-flex items-center gap-1 rounded-full bg-forest px-3 py-1.5 text-xs font-semibold text-ivory"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                  <button onClick={() => quick(x, { published: !x.published })} className="inline-flex items-center gap-1 rounded-full border border-charcoal/15 bg-white px-3 py-1.5 text-xs font-semibold">{x.published ? <><EyeOff className="h-3.5 w-3.5" /> Hide</> : <><Eye className="h-3.5 w-3.5" /> Show</>}</button>
                  <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded-full p-1.5 hover:bg-black/5 disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                  <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded-full p-1.5 hover:bg-black/5 disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  <a href={viewHref(x.slug)} target="_blank" rel="noopener noreferrer" className="ml-auto text-xs font-semibold text-forest">View ↗</a>
                  <button onClick={() => remove(x)} className="rounded-full p-1.5 text-red-700 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {edit && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/50 p-3 sm:p-6" role="dialog" aria-modal="true">
          <div className="mx-auto max-w-3xl rounded-2xl bg-[#FBF8F1] p-5 shadow-2xl sm:p-7">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-sans text-xl font-bold">{isNew ? `Add ${noun}` : `Edit ${noun}`}</h2><button onClick={() => setEdit(null)} aria-label="Close"><X /></button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Name *</label><input className="field" value={edit.title} onChange={(e) => { const t = e.target.value; setEdit((x) => x && { ...x, title: t, slug: isNew ? slugify(t) : x.slug }); }} /></div>
              <div><label className="label">Web address name</label><input className="field" value={edit.slug} onChange={(e) => set("slug", slugify(e.target.value))} /><p className="mt-1 text-[11px] text-charcoal-500">Used in links, e.g. …#{edit.slug || "name"}</p></div>
              {fields.map((f) => {
                const v = edit[f.k];
                if (f.type === "image") return <div key={f.k} className="sm:col-span-2"><ImagePicker label={f.label} value={(v as Img) || null} onChange={(im) => set(f.k, im)} aspect={f.aspect} allowRemove /></div>;
                if (f.type === "icon") return (
                  <div key={f.k} className="sm:col-span-2"><label className="label">{f.label}</label>
                    <div className="flex flex-wrap gap-2">{ICON_NAMES.map((n) => <button type="button" key={n} onClick={() => set(f.k, n)} title={n} className={`grid h-11 w-11 place-items-center rounded-xl border ${v === n ? "border-forest bg-forest text-ivory" : "border-charcoal/15 bg-white text-forest"}`}><ServiceIcon name={n} size={20} /></button>)}</div>
                  </div>
                );
                if (f.type === "check") return <label key={f.k} className="flex items-start gap-2 text-sm sm:col-span-2"><input type="checkbox" className="mt-1" checked={!!v} onChange={(e) => set(f.k, e.target.checked)} /><span>{f.label}{f.help && <span className="block text-xs text-charcoal-500">{f.help}</span>}</span></label>;
                if (f.type === "lines") return (
                  <div key={f.k} className="sm:col-span-2"><label className="label">{f.label}</label>
                    <textarea className="field py-2" rows={4} value={((v as string[]) || []).join("\n")} onChange={(e) => set(f.k, e.target.value.split("\n"))} />
                    <p className="mt-1 text-[11px] text-charcoal-500">{f.help || "One point per line."}</p>
                  </div>
                );
                return (
                  <div key={f.k} className={f.full || f.type === "textarea" ? "sm:col-span-2" : ""}><label className="label">{f.label}</label>
                    {f.type === "textarea" ? <textarea className="field py-2" rows={3} value={String(v ?? "")} onChange={(e) => set(f.k, e.target.value)} placeholder={f.placeholder} /> : <input className="field" value={String(v ?? "")} onChange={(e) => set(f.k, e.target.value)} placeholder={f.placeholder} />}
                    {f.help && <p className="mt-1 text-[11px] text-charcoal-500">{f.help}</p>}
                  </div>
                );
              })}
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.published} onChange={(e) => set("published", e.target.checked)} /> Show on website</label>
            </div>
            <div className="mt-6 flex gap-3"><button onClick={save} disabled={saving} className="btn-forest">{saving ? "Saving…" : "Save"}</button><button onClick={() => setEdit(null)} className="rounded-xl px-4 text-sm">Cancel</button></div>
          </div>
        </div>
      )}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
