"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Copy, FileOutput, Mail, MessageCircle, Pencil, Printer, Trash2, Wallet, XCircle } from "lucide-react";
import { Card, ErrorBox, Loading, Toast } from "@/components/admin/ui";
import DocView from "@/components/admin/billing/DocView";
import { type Biz, type Doc, STATUS, fdate, inr, todayIso } from "@/components/admin/billing/shared";

export default function DocPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [biz, setBiz] = useState<Biz | null>(null);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });
  const [pay, setPay] = useState({ date: todayIso(), amount: "", method: "UPI", ref: "", note: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([fetch(`/api/admin/billing/${params.id}`).then((r) => r.json()), fetch("/api/admin/settings").then((r) => r.json())])
      .then(([d, s]) => { if (d.item) { setDoc(d.item); setPay((p) => ({ ...p, amount: d.item.balance > 0 ? String(d.item.balance) : "" })); } else setErr(d.error || "Not found"); setBiz(s.settings?.billing); })
      .catch((e) => setErr(e.message));
  }, [params.id]);

  const call = async (url: string, method: string, body?: unknown) => {
    setBusy(true);
    try {
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Something went wrong");
      return d;
    } catch (e) { setToast({ msg: (e as Error).message, type: "err" }); return null; } finally { setBusy(false); }
  };

  if (err) return <ErrorBox msg={err} />;
  if (!doc || !biz) return <Loading />;
  const isQuote = doc.kind === "quote";
  const label = isQuote ? "Quotation" : "Invoice";
  const st = STATUS[doc.status];
  const phone = doc.customer.phone.replace(/\D/g, "");
  const wa = `https://wa.me/${phone.length === 10 ? "91" + phone : phone}?text=${encodeURIComponent(
    `Hello ${doc.customer.name},\n\nYour ${label.toLowerCase()} ${doc.number} from ${biz.businessName}:\nTotal: ${inr(doc.total)}${!isQuote && doc.balance > 0 ? `\nBalance due: ${inr(doc.balance)}` : ""}${biz.upiId && !isQuote && doc.balance > 0 ? `\nUPI: ${biz.upiId}` : ""}\n\nThe PDF is attached. Thank you!`
  )}`;
  const mail = `mailto:${doc.customer.email}?subject=${encodeURIComponent(`${label} ${doc.number} — ${biz.businessName}`)}&body=${encodeURIComponent(`Dear ${doc.customer.name},\n\nPlease find attached ${label.toLowerCase()} ${doc.number} for ${inr(doc.total)}.\n\nRegards,\n${biz.businessName}`)}`;
  const btn = "inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50";

  return (
    <>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href={`/admin/billing?kind=${doc.kind}`} className="rounded-full p-2 hover:bg-black/5" aria-label="Back"><ArrowLeft /></Link>
          <div>
            <h1 className="font-sans text-xl font-bold sm:text-2xl">{label} {doc.number}</h1>
            <p className="text-sm text-charcoal-500">{doc.customer.name} · {fdate(doc.date)} · <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${st?.c}`}>{st?.t}</span></p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory"><Printer className="h-4 w-4" /> Print / Save PDF</button>
          {phone && <a href={wa} target="_blank" rel="noopener noreferrer" className={btn}><MessageCircle className="h-4 w-4 text-[#11713a]" /> WhatsApp</a>}
          {doc.customer.email && <a href={mail} className={btn}><Mail className="h-4 w-4" /> Email</a>}
          {doc.status !== "converted" && doc.status !== "cancelled" && <Link href={`/admin/billing/${doc._id}/edit`} className={btn}><Pencil className="h-4 w-4" /> Edit</Link>}
          {isQuote && !doc.toInvoice && (
            <button disabled={busy} className={btn} onClick={async () => { const d = await call(`/api/admin/billing/${doc._id}/convert`, "POST"); if (d) router.push(`/admin/billing/${d.item._id}`); }}><FileOutput className="h-4 w-4" /> Convert to Invoice</button>
          )}
          {isQuote && doc.toInvoice && <Link href={`/admin/billing/${doc.toInvoice}`} className={btn}><FileOutput className="h-4 w-4" /> Open Invoice</Link>}
          {!isQuote && doc.fromQuote && <Link href={`/admin/billing/${doc.fromQuote}`} className={btn}><Copy className="h-4 w-4" /> From Quotation</Link>}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_330px]">
        <div className="overflow-x-auto"><DocView doc={doc} biz={biz} /></div>

        <div className="no-print space-y-4">
          {isQuote && doc.status !== "converted" && (
            <Card>
              <p className="mb-2 text-sm font-bold">Quotation status</p>
              <div className="flex flex-wrap gap-2">
                {(["draft", "sent", "accepted", "rejected"] as const).map((s) => (
                  <button key={s} disabled={busy} onClick={async () => { const d = await call(`/api/admin/billing/${doc._id}`, "PUT", { status: s }); if (d) setDoc(d.item); }} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${doc.status === s ? "bg-forest text-ivory" : "border border-charcoal/15 bg-white"}`}>{STATUS[s].t}</button>
                ))}
              </div>
            </Card>
          )}

          {!isQuote && (
            <Card>
              <p className="mb-1 flex items-center gap-2 text-sm font-bold"><Wallet className="h-4 w-4" /> Payments</p>
              <p className="mb-3 text-sm">Paid <b>{inr(doc.paid)}</b> of {inr(doc.total)} · Balance <b className={doc.balance > 0 ? "text-amber-700" : "text-emerald-700"}>{inr(doc.balance)}</b></p>
              {doc.payments.length > 0 && (
                <ul className="mb-3 divide-y divide-charcoal/10 rounded-xl bg-white text-sm">
                  {doc.payments.map((p) => (
                    <li key={p._id} className="flex items-center justify-between gap-2 px-3 py-2">
                      <span><b>{inr(p.amount)}</b> <span className="text-xs text-charcoal-500">{fdate(p.date)} · {p.method}{p.ref ? ` · ${p.ref}` : ""}</span></span>
                      <button aria-label="Remove payment" className="rounded p-1 text-red-700 hover:bg-red-50" onClick={async () => { if (!confirm("Remove this payment?")) return; const d = await call(`/api/admin/billing/${doc._id}/payments?pid=${p._id}`, "DELETE"); if (d) setDoc(d.item); }}><Trash2 className="h-3.5 w-3.5" /></button>
                    </li>
                  ))}
                </ul>
              )}
              {doc.status !== "cancelled" && doc.balance > 0 && (
                <form className="grid gap-2" onSubmit={async (e) => { e.preventDefault(); const d = await call(`/api/admin/billing/${doc._id}/payments`, "POST", { ...pay, amount: Number(pay.amount) }); if (d) { setDoc(d.item); setPay((x) => ({ ...x, amount: d.item.balance > 0 ? String(d.item.balance) : "", ref: "", note: "" })); setToast({ msg: "Payment recorded", type: "ok" }); } }}>
                  <div className="grid grid-cols-2 gap-2">
                    <input className="field !min-h-[40px] rounded-xl text-sm" type="number" min={0} step="any" placeholder="Amount ₹" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} required />
                    <input className="field !min-h-[40px] rounded-xl text-sm" type="date" value={pay.date} onChange={(e) => setPay({ ...pay, date: e.target.value })} />
                    <select className="field !min-h-[40px] rounded-xl text-sm" value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>{["UPI", "Cash", "Card", "Bank transfer", "Cheque", "Online (Razorpay)"].map((m) => <option key={m}>{m}</option>)}</select>
                    <input className="field !min-h-[40px] rounded-xl text-sm" placeholder="Ref / Txn ID" value={pay.ref} onChange={(e) => setPay({ ...pay, ref: e.target.value })} />
                  </div>
                  <button disabled={busy} className="btn-forest !min-h-[42px] justify-center"><CheckCircle2 className="h-4 w-4" /> Record payment</button>
                </form>
              )}
            </Card>
          )}

          <Card>
            <p className="mb-2 text-sm font-bold">More</p>
            <div className="flex flex-col items-start gap-2 text-sm">
              <Link href={`/admin/billing/statement?name=${encodeURIComponent(doc.customer.name)}&key=${encodeURIComponent(doc.customerKey)}`} className="font-semibold text-forest">Customer statement →</Link>
              {!isQuote && doc.status !== "cancelled" && (
                <button disabled={busy} className="flex items-center gap-1 text-red-700" onClick={async () => { if (!confirm("Cancel this invoice? It will stay in your records as cancelled.")) return; const d = await call(`/api/admin/billing/${doc._id}`, "PUT", { status: "cancelled" }); if (d) setDoc(d.item); }}><XCircle className="h-4 w-4" /> Cancel invoice</button>
              )}
              {(isQuote || doc.paid === 0) && (
                <button disabled={busy} className="flex items-center gap-1 text-red-700" onClick={async () => { if (!confirm(`Delete this ${label.toLowerCase()} permanently?`)) return; const d = await call(`/api/admin/billing/${doc._id}`, "DELETE"); if (d) router.push(`/admin/billing?kind=${doc.kind}`); }}><Trash2 className="h-4 w-4" /> Delete</button>
              )}
            </div>
          </Card>
        </div>
      </div>
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
