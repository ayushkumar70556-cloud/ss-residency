import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { BillingDoc } from "@/lib/models";

export const dynamic = "force-dynamic";
const day = (s: string, end = false) => new Date(`${s}T${end ? "23:59:59" : "00:00:00"}+05:30`);

/**
 * Account statement. ?key=<customerKey> for one customer (or omit for all customers),
 * &from=YYYY-MM-DD&to=YYYY-MM-DD. Returns opening balance, dated entries (invoice = debit, payment = credit), closing balance.
 */
export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const sp = new URL(req.url).searchParams;
  const key = sp.get("key") || "";
  const from = sp.get("from") || "", to = sp.get("to") || "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return NextResponse.json({ error: "Choose the From and To dates" }, { status: 422 });
  const f = day(from), t = day(to, true);
  const invoices = await BillingDoc.find({ kind: "invoice", status: { $ne: "cancelled" }, ...(key ? { customerKey: key } : {}) }).select("number date total payments customer customerKey").lean();

  type Row = { date: Date; type: "invoice" | "payment"; ref: string; customer: string; debit: number; credit: number; detail: string };
  const rows: Row[] = [];
  let opening = 0;
  for (const inv of invoices) {
    const d = new Date(inv.date);
    if (d < f) opening += inv.total || 0;
    else if (d <= t) rows.push({ date: d, type: "invoice", ref: inv.number, customer: inv.customer.name, debit: inv.total || 0, credit: 0, detail: "Invoice" });
    for (const p of inv.payments || []) {
      const pd = new Date(p.date);
      if (pd < f) opening -= p.amount;
      else if (pd <= t) rows.push({ date: pd, type: "payment", ref: inv.number, customer: inv.customer.name, debit: 0, credit: p.amount, detail: `Payment · ${p.method}${p.ref ? ` · ${p.ref}` : ""}` });
    }
  }
  rows.sort((a, b) => +a.date - +b.date || (a.type === "invoice" ? -1 : 1));
  let bal = opening;
  const entries = rows.map((r) => ({ ...r, balance: (bal = Math.round((bal + r.debit - r.credit) * 100) / 100) }));
  const totals = { debit: rows.reduce((a, r) => a + r.debit, 0), credit: rows.reduce((a, r) => a + r.credit, 0) };
  const customer = key ? invoices[0]?.customer || null : null;
  return NextResponse.json({ customer, from, to, opening: Math.round(opening * 100) / 100, entries, totals, closing: Math.round(bal * 100) / 100 });
}
