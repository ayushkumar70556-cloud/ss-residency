import "server-only";
import { z } from "zod";
import { Counter } from "./models";

export const lineSchema = z.object({
  description: z.string().trim().min(1, "Item description is required").max(300),
  sac: z.string().trim().max(20).optional().default(""),
  qty: z.coerce.number().min(0).max(100000),
  unit: z.string().trim().max(20).optional().default(""),
  rate: z.coerce.number().min(0).max(10000000),
  taxPercent: z.coerce.number().min(0).max(40),
});
export const docSchema = z.object({
  kind: z.enum(["quote", "invoice"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  status: z.enum(["draft", "sent", "accepted", "rejected", "converted", "unpaid", "partial", "paid", "cancelled"]).optional(),
  customer: z.object({
    name: z.string().trim().min(2, "Customer name is required").max(120),
    phone: z.string().trim().max(30).optional().default(""),
    email: z.string().trim().max(160).optional().default(""),
    address: z.string().trim().max(400).optional().default(""),
    gstin: z.string().trim().toUpperCase().max(20).optional().default(""),
  }),
  items: z.array(lineSchema).min(1, "Add at least one item").max(60),
  discount: z.coerce.number().min(0).max(10000000).optional().default(0),
  interState: z.boolean().optional().default(false),
  notes: z.string().max(1000).optional().default(""),
  terms: z.string().max(2000).optional().default(""),
  enquiry: z.string().optional().or(z.literal("")),
});
export type DocInput = z.infer<typeof docSchema>;

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Line totals; discount is applied before tax, spread proportionally across lines. */
export function computeTotals(items: { qty: number; rate: number; taxPercent: number }[], discount = 0, payments: { amount: number }[] = []) {
  const gross = items.reduce((a, i) => a + i.qty * i.rate, 0);
  const disc = Math.min(discount, gross);
  const factor = gross > 0 ? (gross - disc) / gross : 1;
  const taxTotal = items.reduce((a, i) => a + i.qty * i.rate * factor * (i.taxPercent / 100), 0);
  const subtotal = r2(gross);
  const total = r2(gross - disc + taxTotal);
  const paid = r2(payments.reduce((a, p) => a + p.amount, 0));
  return { subtotal, taxTotal: r2(taxTotal), total, paid, balance: r2(total - paid) };
}

export const customerKey = (c: { name: string; phone?: string }) => {
  const digits = (c.phone || "").replace(/\D/g, "").slice(-10);
  return digits.length >= 8 ? `p:${digits}` : `n:${c.name.trim().toLowerCase()}`;
};

/** Next number like INV/2026-27/0007 — financial year (April–March) based, per kind. */
export async function nextNumber(kind: "quote" | "invoice", prefix: string) {
  const now = new Date(Date.now() + 5.5 * 3600_000);
  const y = now.getUTCFullYear(), fyStart = now.getUTCMonth() >= 3 ? y : y - 1;
  const fy = `${fyStart}-${String((fyStart + 1) % 100).padStart(2, "0")}`;
  const c = await Counter.findOneAndUpdate({ key: `${kind}:${fy}` }, { $inc: { seq: 1 } }, { upsert: true, new: true });
  return `${prefix || (kind === "quote" ? "QT" : "INV")}/${fy}/${String(c.seq).padStart(4, "0")}`;
}

export const invoiceStatus = (total: number, paid: number, current?: string) =>
  current === "cancelled" ? "cancelled" : paid <= 0 ? "unpaid" : paid + 0.009 < total ? "partial" : "paid";
