"use client";
import { useState } from "react";
import { MessageCircle, Phone, Trash2, Mail } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast, api, useAdminList } from "@/components/admin/ui";

type E = { _id: string; source: string; fullName?: string; email?: string; phone?: string; checkIn?: string; checkOut?: string; adults?: number; children?: number; guests?: number; accommodation?: string; message?: string; status: string; notes?: string; createdAt: string };
const STATUSES = ["new", "contacted", "confirmed", "cancelled", "closed"];
const badge: Record<string, string> = { new: "bg-gold/20 text-gold-dark", contacted: "bg-blue-50 text-blue-800", confirmed: "bg-emerald-50 text-emerald-800", cancelled: "bg-red-50 text-red-800", closed: "bg-charcoal/5 text-charcoal-500" };
const d = (s?: string) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

export default function Enquiries() {
  const [filter, setFilter] = useState("all");
  const { items, setItems, loading, error } = useAdminList<E>(`/api/admin/enquiries?status=${filter}`);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  const update = async (id: string, body: Partial<E>) => {
    try {
      const { item } = await api(`/api/admin/enquiries/${id}`, "PATCH", body);
      setItems((l) => l.map((x) => (x._id === id ? item : x)));
      setToast({ msg: "Saved", type: "ok" });
    } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this enquiry permanently?")) return;
    try { await api(`/api/admin/enquiries/${id}`, "DELETE"); setItems((l) => l.filter((x) => x._id !== id)); } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };

  return (
    <>
      <PageTitle title="Booking Enquiries" sub="Enquiries from the booking widget, contact form and room pages" />
      <div className="mb-6 flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] ${filter === s ? "bg-forest text-ivory" : "border border-charcoal/15 bg-white"}`}>{s}</button>
        ))}
      </div>
      <ErrorBox msg={error} />
      {loading ? <Loading /> : items.length === 0 ? <Card><p className="text-sm text-charcoal-500">No enquiries yet.</p></Card> : (
        <div className="space-y-4">
          {items.map((e) => (
            <Card key={e._id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-2xl text-forest">{e.fullName || "Booking widget enquiry"}</h3>
                    <span className={`px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${badge[e.status]}`}>{e.status}</span>
                    <span className="text-xs text-charcoal-500">{e.source} · {new Date(e.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-4">
                    <div><dt className="text-xs text-charcoal-500">Check-in</dt><dd>{d(e.checkIn)}</dd></div>
                    <div><dt className="text-xs text-charcoal-500">Check-out</dt><dd>{d(e.checkOut)}</dd></div>
                    <div><dt className="text-xs text-charcoal-500">Guests</dt><dd>{e.guests ?? `${e.adults ?? 0} adults, ${e.children ?? 0} children`}</dd></div>
                    <div><dt className="text-xs text-charcoal-500">Preference</dt><dd>{e.accommodation || "—"}</dd></div>
                  </dl>
                  {e.message && <p className="mt-3 whitespace-pre-line bg-ivory p-3 text-sm">{e.message}</p>}
                  <div className="mt-3 flex flex-wrap gap-4 text-sm">
                    {e.phone && <a href={`tel:${e.phone}`} className="flex items-center gap-1 text-forest underline"><Phone className="h-4 w-4" />{e.phone}</a>}
                    {e.phone && <a href={`https://wa.me/${e.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-forest underline"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
                    {e.email && <a href={`mailto:${e.email}`} className="flex items-center gap-1 text-forest underline"><Mail className="h-4 w-4" />{e.email}</a>}
                  </div>
                </div>
                <div className="flex w-full flex-col gap-2 lg:w-64">
                  <select className="field !min-h-[40px] text-sm" value={e.status} onChange={(ev) => update(e._id, { status: ev.target.value })} aria-label="Status">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <textarea className="field py-2 text-sm" rows={2} placeholder="Internal notes" defaultValue={e.notes} onBlur={(ev) => ev.target.value !== (e.notes || "") && update(e._id, { notes: ev.target.value })} />
                  <button onClick={() => remove(e._id)} className="flex items-center justify-center gap-2 py-2 text-xs text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Delete</button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
