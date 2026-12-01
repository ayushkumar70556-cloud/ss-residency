"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2, UserRound } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle } from "@/components/admin/ui";
import { type Biz, type Customer, type Doc, type Line, inr, isoDay, todayIso, totals } from "./shared";

type Room = { name: string; price: number | null };
type Suggest = Customer & { key: string; docs: number; balance: number; from: string };
const emptyLine = (b?: Biz): Line => ({ description: "", sac: b?.sac || "", qty: 1, unit: "", rate: 0, taxPercent: b?.defaultTax || 0 });
const QUICK = [
  "Airport pick-up / drop", "Sightseeing (vehicle with driver)", "Houseboat / boating", "Tour package", "Extra bed", "Food & beverages", "Mini function / hall", "Laundry",
];

export default function Editor({ kind, id, enquiryId }: { kind: "quote" | "invoice"; id?: string; enquiryId?: string }) {
  const router = useRouter();
  const [biz, setBiz] = useState<Biz | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [docKind, setDocKind] = useState(kind);
  const [date, setDate] = useState(todayIso());
  const [due, setDue] = useState("");
  const [status, setStatus] = useState(kind === "quote" ? "draft" : "unpaid");
  const [c, setC] = useState<Customer>({ name: "", phone: "", email: "", address: "", gstin: "" });
  const [items, setItems] = useState<Line[]>([]);
  const [discount, setDiscount] = useState(0);
  const [interState, setInterState] = useState(false);
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");
  const [enq, setEnq] = useState(enquiryId || "");
  const [paid, setPaid] = useState(0);
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [sugs, setSugs] = useState<Suggest[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const [st, ac] = await Promise.all([fetch("/api/admin/settings").then((r) => r.json()), fetch("/api/admin/accommodations").then((r) => r.json())]);
        const b: Biz = st.settings.billing;
        setBiz(b);
        setRooms((ac.items || []).map((r: Room) => ({ name: r.name, price: r.price })));
        if (id) {
          const d: Doc = (await fetch(`/api/admin/billing/${id}`).then((r) => r.json())).item;
          setDocKind(d.kind); setDate(isoDay(d.date)); setDue(isoDay(d.dueDate)); setStatus(d.status); setC(d.customer);
          setItems(d.items); setDiscount(d.discount || 0); setInterState(!!d.interState); setNotes(d.notes || ""); setTerms(d.terms || ""); setEnq(d.enquiry || ""); setPaid(d.paid || 0);
        } else {
          setTerms(b.terms || "");
          if (kind === "quote") setDue(isoDay(new Date(Date.now() + 7 * 86400_000)));
          if (enquiryId) {
            const r = await fetch(`/api/admin/enquiries/${enquiryId}`).then((x) => x.json());
            const e = r.item, g = r.guest;
            if (e) {
              setC({ name: g?.fullName || e.fullName || "", phone: e.phone || g?.phone || "", email: e.email || g?.email || "", address: g ? [g.address, g.city, g.state, g.pincode].filter(Boolean).join(", ") : "", gstin: "" });
              const nights = e.checkIn && e.checkOut ? Math.max(1, Math.round((+new Date(e.checkOut) - +new Date(e.checkIn)) / 86400_000)) : 1;
              const room = (ac.items || []).find((x: Room) => x.name === e.accommodation);
              const span = e.checkIn ? ` (${new Date(e.checkIn).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${e.checkOut ? new Date(e.checkOut).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""})` : "";
              const list: Line[] = [{ ...emptyLine(b), description: `${e.accommodation && e.accommodation !== "No preference" ? e.accommodation : "Room"} — accommodation${span}`, qty: nights, unit: "night", rate: room?.price || 0 }];
              if (e.paidOnline > 0) setNotes(`Advance of ₹${e.paidOnline.toLocaleString("en-IN")} received online.`);
              setItems(list);
            }
          }
        }
        setItems((l) => (l.length ? l : [emptyLine(b)]));
        setReady(true);
      } catch (x) { setErr((x as Error).message); }
    })();
  }, [id, kind, enquiryId]);

  useEffect(() => {
    if (q.trim().length < 2) return setSugs([]);
    const t = setTimeout(() => fetch(`/api/admin/billing/customers?q=${encodeURIComponent(q)}`).then((r) => r.json()).then((d) => setSugs(d.items || [])).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);

  const t = useMemo(() => totals(items, discount, paid), [items, discount, paid]);
  const setLine = (n: number, k: keyof Line, v: string | number) => setItems((l) => l.map((x, i) => (i === n ? { ...x, [k]: v } : x)));
  const addLine = (desc = "", rate = 0, unit = "") => biz && setItems((l) => [...l, { ...emptyLine(biz), description: desc, rate, unit }]);

  const save = async () => {
    setErr("");
    if (c.name.trim().length < 2) return setErr("Enter the customer name");
    const clean = items.filter((i) => i.description.trim());
    if (!clean.length) return setErr("Add at least one item");
    setBusy(true);
    try {
      const body = { kind: docKind, date, dueDate: due, status, customer: c, items: clean.map((i) => ({ ...i, qty: Number(i.qty), rate: Number(i.rate), taxPercent: Number(i.taxPercent) })), discount: Number(discount) || 0, interState, notes, terms, enquiry: enq };
      const r = await fetch(id ? `/api/admin/billing/${id}` : "/api/admin/billing", { method: id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not save");
      router.push(`/admin/billing/${d.item._id}`);
    } catch (x) { setErr((x as Error).message); setBusy(false); }
  };

  if (!ready) return err ? <ErrorBox msg={err} /> : <Loading />;
  const label = docKind === "quote" ? "Quotation" : "Invoice";
  const field = "field !min-h-[42px] rounded-xl text-sm";

  return (
    <>
      <PageTitle title={`${id ? "Edit" : "New"} ${label}`} sub={docKind === "quote" ? "Send the guest a price estimate. You can turn it into an invoice later with one click." : "Bill for a stay or service. Record payments after saving."} />
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-sans text-lg font-bold"><UserRound className="h-5 w-5" /> Customer</h2>
            <div className="relative mb-4">
              <div className="flex items-center gap-2 rounded-xl border border-charcoal/15 bg-white px-3"><Search className="h-4 w-4 text-charcoal-500" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a past customer or guest (name / phone)…" className="w-full bg-transparent py-2.5 text-sm focus:outline-none" /></div>
              {sugs.length > 0 && (
                <ul className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-charcoal/10 bg-white shadow-xl">
                  {sugs.map((s, i) => (
                    <li key={i}><button type="button" onClick={() => { setC({ name: s.name, phone: s.phone || "", email: s.email || "", address: s.address || "", gstin: s.gstin || "" }); setQ(""); setSugs([]); }} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-ivory">
                      <span><b>{s.name}</b> <span className="text-charcoal-500">{s.phone}</span></span>
                      <span className="text-xs text-charcoal-500">{s.from === "guest" ? "Guest Register" : `${s.docs} bill${s.docs > 1 ? "s" : ""}${s.balance > 0 ? ` · due ${inr(s.balance)}` : ""}`}</span>
                    </button></li>
                  ))}
                </ul>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="label">Name *</label><input className={field} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></div>
              <div><label className="label">Phone</label><input className={field} type="tel" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} /></div>
              <div><label className="label">Email</label><input className={field} type="email" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} /></div>
              <div><label className="label">Customer GSTIN (if company)</label><input className={field} value={c.gstin} onChange={(e) => setC({ ...c, gstin: e.target.value.toUpperCase() })} /></div>
              <div className="sm:col-span-2"><label className="label">Address</label><input className={field} value={c.address} onChange={(e) => setC({ ...c, address: e.target.value })} /></div>
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 font-sans text-lg font-bold">Items</h2>
            <div className="space-y-3">
              {items.map((it, n) => (
                <div key={n} className="rounded-xl border border-charcoal/10 bg-white p-3">
                  <div className="grid gap-2 sm:grid-cols-[1fr_110px]">
                    <input className={field} placeholder="Description (e.g. Deluxe Room — 2 nights)" value={it.description} onChange={(e) => setLine(n, "description", e.target.value)} list="desc-list" />
                    <input className={field} placeholder="SAC" value={it.sac} onChange={(e) => setLine(n, "sac", e.target.value)} />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-[90px_90px_1fr_100px_1fr_40px] sm:items-center">
                    <label className="text-[11px] text-charcoal-500">Qty<input className={field} type="number" min={0} step="any" value={it.qty} onChange={(e) => setLine(n, "qty", e.target.value as unknown as number)} /></label>
                    <label className="text-[11px] text-charcoal-500">Unit<input className={field} placeholder="night" value={it.unit} onChange={(e) => setLine(n, "unit", e.target.value)} /></label>
                    <label className="text-[11px] text-charcoal-500">Rate (₹)<input className={field} type="number" min={0} step="any" value={it.rate} onChange={(e) => setLine(n, "rate", e.target.value as unknown as number)} /></label>
                    <label className="text-[11px] text-charcoal-500">GST %<select className={field} value={it.taxPercent} onChange={(e) => setLine(n, "taxPercent", Number(e.target.value))}>{[0, 5, 12, 18, 28].map((r) => <option key={r} value={r}>{r}%</option>)}</select></label>
                    <p className="self-end pb-2 text-right text-sm font-bold">{inr((Number(it.qty) || 0) * (Number(it.rate) || 0))}</p>
                    <button type="button" onClick={() => setItems((l) => (l.length > 1 ? l.filter((_, i) => i !== n) : l))} className="self-end justify-self-end rounded-lg p-2 text-red-700 hover:bg-red-50" aria-label="Remove item"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
              <datalist id="desc-list">{rooms.map((r) => <option key={r.name} value={`${r.name} — accommodation`} />)}{QUICK.map((x) => <option key={x} value={x} />)}</datalist>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => addLine()} className="inline-flex items-center gap-1 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory"><Plus className="h-4 w-4" /> Add item</button>
              {rooms.map((r) => <button key={r.name} type="button" onClick={() => addLine(`${r.name} — accommodation`, r.price || 0, "night")} className="rounded-full border border-charcoal/15 bg-white px-3 py-2 text-xs font-semibold">+ {r.name}{r.price ? ` (${inr(r.price).replace(".00", "")})` : ""}</button>)}
              {QUICK.slice(0, 4).map((x) => <button key={x} type="button" onClick={() => addLine(x)} className="rounded-full border border-charcoal/15 bg-white px-3 py-2 text-xs">+ {x}</button>)}
            </div>
          </Card>

          <Card>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="label">Notes (shown on the document)</label><textarea className="field rounded-xl py-2 text-sm" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
              <div><label className="label">Terms &amp; conditions</label><textarea className="field rounded-xl py-2 text-sm" rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} /></div>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="xl:sticky xl:top-24">
            <div className="grid gap-3">
              {!id && (
                <div className="grid grid-cols-2 gap-1 rounded-full bg-[#EFE9DA] p-1 text-sm font-semibold">
                  {(["quote", "invoice"] as const).map((k) => <button key={k} type="button" onClick={() => { setDocKind(k); setStatus(k === "quote" ? "draft" : "unpaid"); }} className={`rounded-full py-2 ${docKind === k ? "bg-forest text-ivory" : ""}`}>{k === "quote" ? "Quotation" : "Invoice"}</button>)}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div><label className="label">Date</label><input className={field} type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
                <div><label className="label">{docKind === "quote" ? "Valid until" : "Due date"}</label><input className={field} type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
              </div>
              {docKind === "quote" && (
                <div><label className="label">Status</label><select className={field} value={status} onChange={(e) => setStatus(e.target.value)}>{["draft", "sent", "accepted", "rejected"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></div>
              )}
              <div><label className="label">Discount (₹)</label><input className={field} type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={interState} onChange={(e) => setInterState(e.target.checked)} /> Customer from another state (IGST)</label>
              <div className="rounded-xl bg-white p-3 text-sm">
                <div className="flex justify-between"><span>Sub-total</span><span>{inr(t.gross)}</span></div>
                {t.disc > 0 && <div className="flex justify-between"><span>Discount</span><span>− {inr(t.disc)}</span></div>}
                {t.byRate.map(([r, v]) => <div key={r} className="flex justify-between text-charcoal-500"><span>{interState ? `IGST ${r}%` : `CGST+SGST ${r}%`}</span><span>{inr(v.tax)}</span></div>)}
                <div className="mt-1 flex justify-between border-t border-charcoal/10 pt-1 text-base font-extrabold"><span>Total</span><span>{inr(t.total)}</span></div>
                {paid > 0 && <div className="flex justify-between text-emerald-700"><span>Paid</span><span>{inr(paid)}</span></div>}
              </div>
              {!biz?.gstin && <p className="text-[11px] text-charcoal-500">Tip: add your GSTIN and bank/UPI details in Settings → Billing so they print on every bill. Ask your accountant which GST rate applies.</p>}
              {err && <p className="text-sm font-semibold text-red-700">{err}</p>}
              <button type="button" onClick={save} disabled={busy} className="btn-forest w-full justify-center">{busy ? "Saving…" : `Save ${label}`}</button>
              <button type="button" onClick={() => router.back()} className="text-sm text-charcoal-500">Cancel</button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
