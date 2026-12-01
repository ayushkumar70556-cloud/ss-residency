import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { BillingDoc } from "@/lib/models";
import { computeTotals, customerKey, docSchema, invoiceStatus } from "@/lib/billing";

const day = (s: string) => new Date(`${s}T00:00:00+05:30`);

async function load(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  return BillingDoc.findById(id);
}

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const doc = await load(params.id);
  return doc ? NextResponse.json({ item: doc }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const doc = await load(params.id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  // Status-only change (e.g. mark quote as sent / accepted, cancel invoice)
  if (body && Object.keys(body).length === 1 && typeof body.status === "string") {
    const allowed = doc.kind === "quote" ? ["draft", "sent", "accepted", "rejected"] : ["cancelled", "unpaid"];
    if (!allowed.includes(body.status)) return NextResponse.json({ error: "Not allowed" }, { status: 400 });
    doc.status = body.status === "unpaid" ? invoiceStatus(doc.total || 0, doc.paid || 0) : body.status;
    await doc.save();
    return NextResponse.json({ item: doc });
  }
  const parsed = docSchema.safeParse({ ...body, kind: doc.kind });
  if (!parsed.success) return NextResponse.json({ error: Object.values(parsed.error.flatten().fieldErrors).flat()[0] || parsed.error.issues[0]?.message || "Please check the details" }, { status: 422 });
  const d = parsed.data;
  const totals = computeTotals(d.items, d.discount, doc.payments);
  Object.assign(doc, {
    customer: d.customer, customerKey: customerKey(d.customer), items: d.items, discount: d.discount, interState: d.interState,
    notes: d.notes, terms: d.terms, date: day(d.date), dueDate: d.dueDate ? day(d.dueDate) : undefined, ...totals,
  });
  if (doc.kind === "invoice") doc.status = invoiceStatus(totals.total, totals.paid, doc.status);
  else if (d.status && ["draft", "sent", "accepted", "rejected"].includes(d.status)) doc.status = d.status;
  await doc.save();
  return NextResponse.json({ item: doc });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const doc = await load(params.id);
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (doc.kind === "invoice" && (doc.paid || 0) > 0) return NextResponse.json({ error: "This invoice has payments. Cancel it instead of deleting, so your records stay correct." }, { status: 400 });
  await doc.deleteOne();
  return NextResponse.json({ ok: true });
}
