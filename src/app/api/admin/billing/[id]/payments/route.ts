import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { BillingDoc } from "@/lib/models";
import { computeTotals, invoiceStatus } from "@/lib/billing";

const pay = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount: z.coerce.number().positive("Enter the amount").max(10000000),
  method: z.string().trim().max(30).default("Cash"),
  ref: z.string().trim().max(80).optional().default(""),
  note: z.string().trim().max(200).optional().default(""),
});

async function save(id: string, mutate: (d: InstanceType<typeof BillingDoc>) => void | Response) {
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await connectDB();
  const doc = await BillingDoc.findById(id);
  if (!doc || doc.kind !== "invoice") return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  const r = mutate(doc);
  if (r) return r;
  const t = computeTotals(doc.items, doc.discount || 0, doc.payments);
  Object.assign(doc, t, { status: invoiceStatus(t.total, t.paid, doc.status) });
  await doc.save();
  return NextResponse.json({ item: doc });
}

/** Record a payment received against an invoice. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const parsed = pay.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Check the payment" }, { status: 422 });
  return save(params.id, (doc) => {
    if (doc.status === "cancelled") return NextResponse.json({ error: "This invoice is cancelled" }, { status: 400 });
    doc.payments.push({ ...parsed.data, date: new Date(`${parsed.data.date}T00:00:00+05:30`) });
  });
}

/** Remove a wrongly entered payment: ?pid=<payment id> */
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const pid = new URL(req.url).searchParams.get("pid") || "";
  return save(params.id, (doc) => {
    const before = doc.payments.length;
    doc.payments.pull({ _id: pid });
    if (doc.payments.length === before) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  });
}
