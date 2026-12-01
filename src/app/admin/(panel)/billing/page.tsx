"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FilePlus2, FileSpreadsheet, FileText, IndianRupee, Receipt, Search, Wallet } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle } from "@/components/admin/ui";
import { STATUS, fdate, inr } from "@/components/admin/billing/shared";

type Row = { _id: string; kind: "quote" | "invoice"; number: string; date: string; status: string; customer: { name: string; phone?: string }; total: number; paid: number; balance: number };
type Summary = { outstanding: number; monthBilled: number; monthReceived: number; openQuotes: number };

function Inner() {
  const p = useSearchParams();
  const router = useRouter();
  const kind = p.get("kind") === "quote" ? "quote" : "invoice";
  const status = p.get("status") || "all";
  const [q, setQ] = useState(p.get("q") || "");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [sum, setSum] = useState<Summary | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    setRows(null);
    fetch(`/api/admin/billing?kind=${kind}&status=${status}&q=${encodeURIComponent(p.get("q") || "")}`, { cache: "no-store" }).then((r) => r.json()).then((d) => { if (d.items) { setRows(d.items); setSum(d.summary); } else setErr(d.error || "Could not load"); }).catch((e) => setErr(e.message));
  }, [kind, status, p]);
  const go = (o: Record<string, string>) => { const s = new URLSearchParams({ kind, status, ...(q ? { q } : {}), ...o }); if (s.get("status") === "all") s.delete("status"); if (!s.get("q")) s.delete("q"); router.push(`/admin/billing?${s}`); };
  const statuses = kind === "quote" ? ["all", "draft", "sent", "accepted", "rejected", "converted"] : ["all", "unpaid", "partial", "paid", "cancelled"];

  return (
    <>
      <PageTitle title="Billing" sub="Quotations, invoices, payments and statements — all in one place." action={
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/billing/new?kind=quote" className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-semibold"><FileText className="h-4 w-4" /> New Quotation</Link>
          <Link href="/admin/billing/new?kind=invoice" className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory"><FilePlus2 className="h-4 w-4" /> New Invoice</Link>
          <Link href="/admin/billing/statement" className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-semibold"><FileSpreadsheet className="h-4 w-4" /> Statement</Link>
        </div>
      } />
      {sum && (
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { l: "Billed this month", v: inr(sum.monthBilled), I: Receipt },
            { l: "Received this month", v: inr(sum.monthReceived), I: IndianRupee },
            { l: "Outstanding (all)", v: inr(sum.outstanding), I: Wallet },
            { l: "Open quotations", v: String(sum.openQuotes), I: FileText },
          ].map(({ l, v, I }) => (
            <Card key={l} className="!p-4"><I className="h-5 w-5 text-gold-dark" /><p className="mt-2 text-xl font-extrabold sm:text-2xl">{v}</p><p className="text-xs text-charcoal-500">{l}</p></Card>
          ))}
        </div>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="grid grid-cols-2 gap-1 rounded-full bg-[#EFE9DA] p-1 text-sm font-semibold">
          {(["invoice", "quote"] as const).map((k) => <button key={k} onClick={() => go({ kind: k, status: "all" })} className={`rounded-full px-5 py-2 ${kind === k ? "bg-forest text-ivory" : ""}`}>{k === "invoice" ? "Invoices" : "Quotations"}</button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); go({ q }); }} className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 sm:max-w-sm">
          <Search className="h-4 w-4 text-charcoal-500" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search number, name, phone…" className="w-full bg-transparent text-sm focus:outline-none" />
        </form>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {statuses.map((s) => <button key={s} onClick={() => go({ status: s })} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status === s ? "bg-forest text-ivory" : "border border-charcoal/15 bg-white"}`}>{s === "all" ? "All" : STATUS[s].t}</button>)}
      </div>
      <ErrorBox msg={err} />
      {!rows ? <Loading /> : rows.length === 0 ? (
        <Card><p className="text-sm text-charcoal-500">No {kind === "quote" ? "quotations" : "invoices"} yet. Tip: open a booking and press “Make quotation” or “Make invoice” to fill it in automatically.</p></Card>
      ) : (
        <>
          <ul className="space-y-3 md:hidden">
            {rows.map((r) => (
              <li key={r._id}><Link href={`/admin/billing/${r._id}`} className="block rounded-xl border border-charcoal/10 bg-[#FBF8F1] p-3">
                <div className="flex items-center justify-between gap-2"><b className="truncate">{r.customer.name}</b><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS[r.status]?.c}`}>{STATUS[r.status]?.t}</span></div>
                <div className="mt-1 flex justify-between text-xs text-charcoal-500"><span>{r.number} · {fdate(r.date)}</span><b className="text-sm text-charcoal">{inr(r.total)}</b></div>
                {kind === "invoice" && r.balance > 0 && r.status !== "cancelled" && <p className="mt-1 text-right text-xs font-semibold text-amber-700">Due {inr(r.balance)}</p>}
              </Link></li>
            ))}
          </ul>
          <Card className="hidden !p-0 md:block">
            <table className="w-full text-left text-sm">
              <thead><tr className="bg-[#EFE9DA] text-xs uppercase tracking-wide text-charcoal-500"><th className="px-4 py-3">Number</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3 text-right">Total</th>{kind === "invoice" && <th className="px-4 py-3 text-right">Balance</th>}<th className="px-4 py-3">Status</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r._id} className="cursor-pointer border-b border-charcoal/5 last:border-0 hover:bg-white" onClick={() => router.push(`/admin/billing/${r._id}`)}>
                    <td className="px-4 py-3 font-semibold text-forest">{r.number}</td><td className="px-4 py-3">{fdate(r.date)}</td>
                    <td className="px-4 py-3">{r.customer.name}<span className="block text-xs text-charcoal-500">{r.customer.phone}</span></td>
                    <td className="px-4 py-3 text-right font-semibold">{inr(r.total)}</td>
                    {kind === "invoice" && <td className={`px-4 py-3 text-right ${r.balance > 0 && r.status !== "cancelled" ? "font-semibold text-amber-700" : ""}`}>{inr(r.status === "cancelled" ? 0 : r.balance)}</td>}
                    <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS[r.status]?.c}`}>{STATUS[r.status]?.t}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </>
  );
}
export default function BillingPage() {
  return <Suspense fallback={<Loading />}><Inner /></Suspense>;
}
