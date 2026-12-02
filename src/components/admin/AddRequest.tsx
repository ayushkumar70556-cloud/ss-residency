"use client";
import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { api } from "@/components/admin/ui";

type Opt = { slug: string; title: string };
type Room = { name: string };
const STATUS = [
  { v: "new", label: "New — not replied yet" },
  { v: "contacted", label: "Talked to guest" },
  { v: "confirmed", label: "Confirmed" },
];

/** "Add" button + form so the owner can enter a phone / walk-in / WhatsApp request by hand. */
export default function AddRequest<T>({ kind, onAdded }: { kind: "booking" | "service"; onAdded: (item: T) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [services, setServices] = useState<Opt[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const blank = { fullName: "", phone: "", email: "", service: "", accommodation: "", checkIn: "", checkOut: "", guests: "", message: "", status: "new", amount: "" };
  const [f, setF] = useState(blank);
  const set = (k: keyof typeof blank, v: string) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (!open) return;
    if (kind === "service" && !services.length) api("/api/admin/services", "GET").then((r) => setServices(r.items || [])).catch(() => {});
    if (kind === "booking" && !rooms.length) api("/api/admin/accommodations", "GET").then((r) => setRooms(r.items || [])).catch(() => {});
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, kind, services.length, rooms.length]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (kind === "service" && !f.service) return setErr("Choose a service");
    setBusy(true);
    try {
      const { item } = await api("/api/admin/enquiries", "POST", {
        kind, ...f,
        guests: f.guests === "" ? undefined : Number(f.guests),
        amount: f.amount === "" ? undefined : Number(f.amount),
      });
      onAdded(item as T);
      setF(blank);
      setOpen(false);
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };

  const lbl = "text-xs font-semibold text-charcoal-500";
  const fld = "field mt-1 !min-h-[44px] rounded-xl text-sm";
  const title = kind === "service" ? "New service request" : "New room booking";

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory shadow-sm hover:opacity-90">
        <Plus className="h-4 w-4" /> {title}
      </button>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6" onClick={() => !busy && setOpen(false)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl" aria-label={title}>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="font-sans text-xl font-bold text-forest">{title}</h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-charcoal/5" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <p className="mb-5 text-sm text-charcoal-500">For requests that came by phone, WhatsApp or walk-in.</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {kind === "service" ? (
                <label className={`${lbl} sm:col-span-2`}>Service *
                  <select className={fld} value={f.service} onChange={(e) => set("service", e.target.value)} required>
                    <option value="">Choose a service…</option>
                    {services.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
                  </select>
                </label>
              ) : (
                <label className={`${lbl} sm:col-span-2`}>Room
                  <select className={fld} value={f.accommodation} onChange={(e) => set("accommodation", e.target.value)}>
                    <option value="">Any room</option>
                    {rooms.map((r) => <option key={r.name}>{r.name}</option>)}
                  </select>
                </label>
              )}
              <label className={lbl}>Guest name *<input className={fld} value={f.fullName} onChange={(e) => set("fullName", e.target.value)} required minLength={2} maxLength={120} /></label>
              <label className={lbl}>Phone *<input className={fld} type="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} required minLength={6} maxLength={30} placeholder="+91…" /></label>
              <label className={`${lbl} sm:col-span-2`}>Email (optional)<input className={fld} type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></label>
              <label className={lbl}>{kind === "service" ? "Date" : "Check-in"}<input className={fld} type="date" value={f.checkIn} onChange={(e) => set("checkIn", e.target.value)} /></label>
              <label className={lbl}>{kind === "service" ? "End date (optional)" : "Check-out"}<input className={fld} type="date" min={f.checkIn || undefined} value={f.checkOut} onChange={(e) => set("checkOut", e.target.value)} /></label>
              <label className={lbl}>Number of guests<input className={fld} type="number" min={0} max={100} inputMode="numeric" value={f.guests} onChange={(e) => set("guests", e.target.value)} /></label>
              <label className={lbl}>Amount received (₹)<input className={fld} type="number" min={0} inputMode="numeric" value={f.amount} onChange={(e) => set("amount", e.target.value)} placeholder="0" /></label>
              <label className={`${lbl} sm:col-span-2`}>Status
                <select className={fld} value={f.status} onChange={(e) => set("status", e.target.value)}>{STATUS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}</select>
              </label>
              <label className={`${lbl} sm:col-span-2`}>Details<textarea className="field mt-1 rounded-xl py-2 text-sm" rows={3} value={f.message} onChange={(e) => set("message", e.target.value)} placeholder={kind === "service" ? "e.g. Pick-up from Kochi airport, flight AI 123 at 10:30 am" : "e.g. Late check-in around 9 pm"} maxLength={2000} /></label>
            </div>
            {err && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</p>}
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-full border border-charcoal/15 py-3 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="flex-1 rounded-full bg-forest py-3 text-sm font-semibold text-ivory disabled:opacity-60">{busy ? "Saving…" : "Save request"}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
