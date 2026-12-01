"use client";
/* eslint-disable @next/next/no-img-element */
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Printer, Search } from "lucide-react";
import { Card, ErrorBox, PageTitle } from "@/components/admin/ui";
import { type Biz, fdate, inr, isoDay, todayIso } from "@/components/admin/billing/shared";

type Cust = { key: string; name: string; phone?: string; balance: number; docs: number; from: string };
type Entry = { date: string; type: "invoice" | "payment"; ref: string; customer: string; debit: number; credit: number; detail: string; balance: number };
type Res = { from: string; to: string; opening: number; entries: Entry[]; totals: { debit: number; credit: number }; closing: number };

function fyStart() {
  const n = new Date(Date.now() + 5.5 * 3600_000);
  const y = n.getUTCMonth() >= 3 ? n.getUTCFullYear() : n.getUTCFullYear() - 1;
  return `${y}-04-01`;
}

function Inner() {
  const p = useSearchParams();
  const [biz, setBiz] = useState<Biz | null>(null);
  const [key, setKey] = useState(p.get("key") || "");
  const [name, setName] = useState(p.get("name") || "");
  const [q, setQ] = useState("");
  const [sugs, setSugs] = useState<Cust[]>([]);
  const [from, setFrom] = useState(fyStart());
  const [to, setTo] = useState(todayIso());
  const [res, setRes] = useState<Res | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => { fetch("/api/admin/settings").then((r) => r.json()).then((s) => setBiz(s.settings?.billing)); }, []);
  useEffect(() => {
    const t = setTimeout(() => fetch(`/api/admin/billing/customers?q=${encodeURIComponent(q)}`).then((r) => r.json()).then((d) => setSugs((d.items || []).filter((c: Cust) => c.key))), 250);
    return () => clearTimeout(t);
  }, [q]);
  const run = async (k = key) => {
    setErr("");
    const r = await fetch(`/api/admin/billing/statement?key=${encodeURIComponent(k)}&from=${from}&to=${to}`);
    const d = await r.json();
    if (!r.ok) return setErr(d.error || "Could not make the statement");
    setRes(d);
  };
  useEffect(() => { if (p.get("key")) run(p.get("key") || ""); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cell = "border-b border-[#eadfc7] px-2 py-1.5";
  return (
    <>
      <div className="no-print">
        <Link href="/admin/billing" className="mb-2 inline-flex items-center gap-1 text-sm text-charcoal-500"><ArrowLeft className="h-4 w-4" /> Billing</Link>
        <PageTitle title="Statement" sub="Account statement for one customer, or all customers, for any period. Invoices add to the balance; payments reduce it." />
        <Card className="mb-5">
          <div className="grid gap-3 md:grid-cols-[1fr_160px_160px_auto] md:items-end">
            <div className="relative">
              <label className="label">Customer</label>
              <div className="flex items-center gap-2 rounded-xl border border-charcoal/15 bg-white px-3">
                <Search className="h-4 w-4 text-charcoal-500" />
                <input value={key ? name : q} onChange={(e) => { setKey(""); setName(""); setQ(e.target.value); }} placeholder="All customers — or type a name / phone" className="w-full bg-transparent py-2.5 text-sm focus:outline-none" />
              </div>
              {!key && q && sugs.length > 0 && (
                <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-charcoal/10 bg-white shadow-xl">
                  {sugs.map((s) => <li key={s.key}><button type="button" className="flex w-full justify-between px-4 py-2 text-left text-sm hover:bg-ivory" onClick={() => { setKey(s.key); setName(s.name); setQ(""); }}><span><b>{s.name}</b> {s.phone}</span><span className="text-xs text-charcoal-500">due {inr(s.balance)}</span></button></li>)}
                </ul>
              )}
            </div>
            <div><label className="label">From</label><input className="field !min-h-[44px] rounded-xl text-sm" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
            <div><label className="label">To</label><input className="field !min-h-[44px] rounded-xl text-sm" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
            <div className="flex gap-2">
              <button onClick={() => run()} className="btn-forest !min-h-[44px]">Show</button>
              {res && <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-charcoal/15 bg-white px-4 text-sm font-semibold"><Printer className="h-4 w-4" /> Print</button>}
            </div>
          </div>
        </Card>
        <ErrorBox msg={err} />
      </div>

      {res && biz && (
        <div className="print-area mx-auto max-w-[820px] bg-white p-6 text-[12.5px] text-[#1d2a22] shadow-xl print:shadow-none sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#12382B] pb-3">
            <div className="flex items-center gap-3">
              <img src="/images/logo-512.webp" alt="" width={56} height={56} className="h-14 w-14 rounded-full" />
              <div><p className="font-serif text-xl font-semibold text-[#12382B]">{biz.businessName}</p><p className="text-[11.5px] text-[#4a504c]">{biz.address}</p>{biz.gstin && <p className="text-[11.5px] font-semibold">GSTIN: {biz.gstin}</p>}</div>
            </div>
            <div className="text-right"><p className="text-lg font-extrabold tracking-[0.12em] text-[#8a6a2f]">STATEMENT</p><p>{fdate(res.from)} – {fdate(res.to)}</p></div>
          </div>
          <p className="mt-3"><b>{key ? name : "All customers"}</b></p>
          <div className="overflow-x-auto">
            <table className="mt-3 w-full min-w-[560px] border-collapse text-left">
              <thead><tr className="bg-[#12382B] text-white"><th className="px-2 py-2">Date</th><th className="px-2 py-2">Particulars</th><th className="px-2 py-2">Ref</th>{!key && <th className="px-2 py-2">Customer</th>}<th className="px-2 py-2 text-right">Debit</th><th className="px-2 py-2 text-right">Credit</th><th className="px-2 py-2 text-right">Balance</th></tr></thead>
              <tbody>
                <tr className="bg-[#f7f2e6] font-semibold"><td className={cell}>{fdate(res.from)}</td><td className={cell} colSpan={key ? 4 : 5}>Opening balance</td><td className={`${cell} text-right`}>{inr(res.opening)}</td></tr>
                {res.entries.map((e, i) => (
                  <tr key={i}>
                    <td className={cell}>{fdate(e.date)}</td><td className={cell}>{e.detail}</td><td className={cell}>{e.ref}</td>{!key && <td className={cell}>{e.customer}</td>}
                    <td className={`${cell} text-right`}>{e.debit ? inr(e.debit) : ""}</td><td className={`${cell} text-right text-emerald-700`}>{e.credit ? inr(e.credit) : ""}</td><td className={`${cell} text-right font-semibold`}>{inr(e.balance)}</td>
                  </tr>
                ))}
                {res.entries.length === 0 && <tr><td className={`${cell} text-center text-charcoal-500`} colSpan={key ? 6 : 7}>No invoices or payments in this period.</td></tr>}
                <tr className="font-bold"><td className="px-2 py-2" colSpan={key ? 3 : 4}>Total</td><td className="px-2 py-2 text-right">{inr(res.totals.debit)}</td><td className="px-2 py-2 text-right">{inr(res.totals.credit)}</td><td className="px-2 py-2 text-right" /></tr>
                <tr className="border-t-2 border-[#12382B] text-[14px] font-extrabold"><td className="px-2 py-2" colSpan={key ? 5 : 6}>Closing balance (amount due)</td><td className="px-2 py-2 text-right">{inr(res.closing)}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-center text-[10px] text-[#9aa09c]">Computer-generated statement · {fdate(isoDay(new Date()))}</p>
        </div>
      )}
    </>
  );
}
export default function StatementPage() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
