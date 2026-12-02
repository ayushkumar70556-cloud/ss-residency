"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageCircle, Phone, Trash2, Mail, X, IdCard, FileText, Receipt } from "lucide-react";
import Link from "next/link";
import { serviceTitle } from "@/config/services";
import { Card, ErrorBox, Loading, PageTitle, Toast, api, useAdminList } from "@/components/admin/ui";
import AddRequest from "@/components/admin/AddRequest";

type E = { _id: string; source: string; fullName?: string; email?: string; phone?: string; checkIn?: string; checkOut?: string; adults?: number; children?: number; guests?: number; accommodation?: string; message?: string; status: string; notes?: string; amount?: number; paymentStatus?: string; paidOnline?: number; service?: string; serviceName?: string; guestRecord?: string; createdAt: string };

/** Simple words for each status (stored value → what the owner sees). */
const STATUSES: { v: string; label: string; help: string; cls: string }[] = [
  { v: "new", label: "New", help: "Not replied yet", cls: "bg-amber-100 text-amber-800" },
  { v: "contacted", label: "Talked to guest", help: "Waiting for guest", cls: "bg-blue-100 text-blue-800" },
  { v: "confirmed", label: "Confirmed", help: "Booking is final", cls: "bg-emerald-100 text-emerald-800" },
  { v: "closed", label: "Completed", help: "Guest has stayed", cls: "bg-sky-100 text-sky-800" },
  { v: "cancelled", label: "Cancelled", help: "Will not come", cls: "bg-red-100 text-red-700" },
];
const S = Object.fromEntries(STATUSES.map((s) => [s.v, s]));
const d = (s?: string) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const SOURCE: Record<string, string> = { "booking-widget": "Booking form", "room-page": "Room page", "contact-form": "Contact form", service: "Website", "admin-booking": "Added by you", "admin-service": "Added by you" };

function Inner() {
  const params = useSearchParams();
  const router = useRouter();
  const type = params.get("type") === "messages" ? "messages" : params.get("type") === "services" ? "services" : "bookings";
  const filter = params.get("status") || "all";
  const q = params.get("q") || "";
  const { items, setItems, loading, error } = useAdminList<E>(`/api/admin/enquiries?type=${type}&status=${filter}&q=${encodeURIComponent(q)}`);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  const go = (next: Record<string, string>) => {
    const p = new URLSearchParams({ type, status: filter, ...(q ? { q } : {}), ...next });
    if (p.get("status") === "all") p.delete("status");
    if (!p.get("q")) p.delete("q");
    router.push(`/admin/enquiries?${p.toString()}`);
  };
  const update = async (id: string, body: Partial<E>) => {
    try {
      const { item } = await api(`/api/admin/enquiries/${id}`, "PATCH", body);
      setItems((l) => l.map((x) => (x._id === id ? item : x)));
      setToast({ msg: "Saved", type: "ok" });
    } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this permanently? This cannot be undone.")) return;
    try { await api(`/api/admin/enquiries/${id}`, "DELETE"); setItems((l) => l.filter((x) => x._id !== id)); } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); }
  };

  return (
    <>
      <PageTitle
        title={type === "bookings" ? "Room Bookings" : type === "services" ? "Service Requests" : "Messages"}
        sub={type === "bookings" ? "Guests who asked to book a room. Change the status after you talk to them." : type === "services" ? "Requests for tours, airport pick-up, boating, tickets, visa, functions and wedding stays." : "Questions sent from the Contact page."}
        action={type !== "messages" ? <AddRequest<E> kind={type === "services" ? "service" : "booking"} onAdded={(item) => { setItems((l) => [item, ...l]); setToast({ msg: "Request added", type: "ok" }); }} /> : undefined}
      />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {[{ v: "all", label: "All" }, ...STATUSES].map((s) => (
          <button key={s.v} onClick={() => go({ status: s.v })} className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === s.v ? "bg-forest text-ivory" : "border border-charcoal/15 bg-white"}`}>{s.label}</button>
        ))}
        {q && <button onClick={() => go({ q: "" })} className="flex items-center gap-1 rounded-full bg-gold/20 px-3 py-2 text-sm">Search: “{q}” <X className="h-4 w-4" /></button>}
      </div>
      <ErrorBox msg={error} />
      {loading ? <Loading /> : items.length === 0 ? (
        <Card><p className="text-sm text-charcoal-500">{q ? "Nothing found for this search." : type === "bookings" ? "No bookings here yet. New ones from the website will show up automatically — or add one with the button above." : type === "services" ? "No service requests yet. Add one with the button above." : "No messages yet."}</p></Card>
      ) : (
        <div className="space-y-4">
          {items.map((e) => {
            const st = S[e.status] || S.new;
            return (
              <Card key={e._id}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-sans text-xl font-bold text-forest">{e.fullName || "Guest"}</h3>
                      <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${st.cls}`}>{st.label}</span>
                      {e.service && <span className="rounded-full bg-gold/25 px-3 py-0.5 text-xs font-bold text-[#6b4a12]">{e.serviceName || serviceTitle(e.service) || e.service}</span>}
                      {e.guestRecord && <Link href={`/admin/guests?q=${encodeURIComponent(e.fullName || "")}`} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800"><IdCard className="h-3.5 w-3.5" /> ID on file</Link>}
                      {e.paymentStatus === "paid" && <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold text-white">Paid online ₹{(e.paidOnline || 0).toLocaleString("en-IN")}</span>}
                      <span className="text-xs text-charcoal-500">{SOURCE[e.source] || e.source} · received {new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                      <div><dt className="text-xs text-charcoal-500">Check-in</dt><dd className="font-medium">{d(e.checkIn)}</dd></div>
                      <div><dt className="text-xs text-charcoal-500">Check-out</dt><dd className="font-medium">{d(e.checkOut)}</dd></div>
                      <div><dt className="text-xs text-charcoal-500">Guests</dt><dd className="font-medium">{e.guests ?? `${e.adults ?? 0} adults, ${e.children ?? 0} children`}</dd></div>
                      <div><dt className="text-xs text-charcoal-500">Room</dt><dd className="font-medium">{!e.accommodation || e.accommodation === "No preference" ? "Any room" : e.accommodation}</dd></div>
                    </dl>
                    {e.message && <p className="mt-3 whitespace-pre-line rounded-xl bg-ivory p-3 text-sm">{e.message}</p>}
                    <div className="mt-3 flex flex-wrap gap-3 text-sm">
                      {e.phone && <a href={`tel:${e.phone}`} className="flex items-center gap-1 rounded-full border border-forest/20 px-3 py-1.5 text-forest"><Phone className="h-4 w-4" />Call</a>}
                      {e.phone && <a href={`https://wa.me/${e.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-full bg-[#25D366]/15 px-3 py-1.5 text-[#11713a]"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
                      {e.email && <a href={`mailto:${e.email}`} className="flex items-center gap-1 rounded-full border border-forest/20 px-3 py-1.5 text-forest"><Mail className="h-4 w-4" />Email</a>}
                      {e.phone && <span className="self-center text-charcoal-500">{e.phone}</span>}
                    </div>
                  </div>
                  <div className="flex w-full flex-col gap-3 lg:w-72">
                    <label className="text-xs font-semibold text-charcoal-500">Status
                      <select className="field mt-1 !min-h-[42px] rounded-xl text-sm" value={e.status} onChange={(ev) => update(e._id, { status: ev.target.value })}>
                        {STATUSES.map((s) => <option key={s.v} value={s.v}>{s.label} — {s.help}</option>)}
                      </select>
                    </label>
                    {type === "bookings" && (
                      <label className="text-xs font-semibold text-charcoal-500">Amount received (₹)
                        <input type="number" min={0} inputMode="numeric" className="field mt-1 !min-h-[42px] rounded-xl text-sm" placeholder="e.g. 4500" defaultValue={e.amount || ""} onBlur={(ev) => Number(ev.target.value || 0) !== (e.amount || 0) && update(e._id, { amount: Number(ev.target.value || 0) })} />
                        <span className="mt-1 block font-normal">Counts in “Earnings” unless the booking is cancelled.</span>
                      </label>
                    )}
                    <label className="text-xs font-semibold text-charcoal-500">My notes (only you see this)
                      <textarea className="field mt-1 rounded-xl py-2 text-sm" rows={2} defaultValue={e.notes} onBlur={(ev) => ev.target.value !== (e.notes || "") && update(e._id, { notes: ev.target.value })} />
                    </label>
                    {type !== "messages" && (
                      <div className="grid grid-cols-2 gap-2">
                        <Link href={`/admin/billing/new?kind=quote&enquiry=${e._id}`} className="flex items-center justify-center gap-1 rounded-xl border border-charcoal/15 bg-white py-2 text-xs font-semibold"><FileText className="h-4 w-4" /> Make quotation</Link>
                        <Link href={`/admin/billing/new?kind=invoice&enquiry=${e._id}`} className="flex items-center justify-center gap-1 rounded-xl bg-forest py-2 text-xs font-semibold text-ivory"><Receipt className="h-4 w-4" /> Make invoice</Link>
                      </div>
                    )}
                    <button onClick={() => remove(e._id)} className="flex items-center justify-center gap-2 rounded-xl py-2 text-xs text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Delete</button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}

export default function Enquiries() {
  return <Suspense fallback={<Loading />}><Inner /></Suspense>;
}
