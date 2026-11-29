import { NextResponse } from "next/server";
import { quoteFor } from "@/lib/payment";
import { notifyNewEnquiry } from "@/lib/notify";
import { ownBooking } from "../shared";

/** Demo-only: pretends the advance was paid so the full flow can be shown. No money moves. */
export async function POST(_: Request, { params }: { params: { id: string } }) {
  const e = await ownBooking(params.id);
  if (!e) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  const q = await quoteFor(e);
  if (!q.demo) return NextResponse.json({ error: "Demo payment is not available." }, { status: 403 });
  if (!q.priced || q.payNow <= 0) return NextResponse.json({ error: "Nothing to pay for this booking." }, { status: 400 });
  e.payId = `DEMO-${Date.now().toString(36).toUpperCase()}`;
  e.paymentStatus = "paid";
  e.paidAt = new Date();
  e.paidOnline = (e.paidOnline || 0) + q.payNow;
  e.amount = (e.amount || 0) + q.payNow;
  await e.save();
  await notifyNewEnquiry({ ...e.toObject(), source: "demo payment", message: `🧪 DEMO payment ₹${q.payNow.toLocaleString("en-IN")} (no real money)` }).catch(() => {});
  return NextResponse.json({ ok: true, paid: q.payNow, payId: e.payId });
}
