import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { BillingDoc } from "@/lib/models";
import { getSettings } from "@/lib/data";
import { computeTotals, nextNumber } from "@/lib/billing";

/** Quotation → Invoice (copies customer and items; the quote is marked "converted"). */
export async function POST(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await connectDB();
  const q = await BillingDoc.findById(params.id);
  if (!q || q.kind !== "quote") return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
  if (q.toInvoice) return NextResponse.json({ item: await BillingDoc.findById(q.toInvoice) });
  const s = await getSettings();
  const items = q.items.map((i: { description: string; sac: string; qty: number; unit: string; rate: number; taxPercent: number }) => ({ description: i.description, sac: i.sac, qty: i.qty, unit: i.unit, rate: i.rate, taxPercent: i.taxPercent }));
  const inv = await BillingDoc.create({
    kind: "invoice", number: await nextNumber("invoice", s.billing.invoicePrefix), date: new Date(), status: "unpaid",
    customer: q.customer, customerKey: q.customerKey, items, discount: q.discount, interState: q.interState,
    notes: q.notes, terms: q.terms, enquiry: q.enquiry, fromQuote: q._id, ...computeTotals(items, q.discount || 0),
  });
  q.status = "converted";
  q.toInvoice = inv._id;
  await q.save();
  return NextResponse.json({ item: inv }, { status: 201 });
}
