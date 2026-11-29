import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyRazorpaySignature } from "@/lib/payment";
import { notifyNewEnquiry } from "@/lib/notify";
import { ownBooking } from "../shared";

const body = z.object({ razorpay_order_id: z.string().min(5), razorpay_payment_id: z.string().min(5), razorpay_signature: z.string().min(10) });

/** Called by the browser after Razorpay says "paid". We trust it only if the signature matches. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const parsed = body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment response" }, { status: 400 });
  const e = await ownBooking(params.id);
  if (!e) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  const { razorpay_order_id: orderId, razorpay_payment_id: payId, razorpay_signature: sig } = parsed.data;
  if (orderId !== e.payOrderId || !verifyRazorpaySignature(orderId, payId, sig)) {
    return NextResponse.json({ error: "We could not verify this payment. If money was deducted, contact us on WhatsApp with your payment ID." }, { status: 400 });
  }
  if (e.payId === payId) return NextResponse.json({ ok: true, already: true });

  // Amount comes from Razorpay's order, not from the browser
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const order = await fetch(`https://api.razorpay.com/v1/orders/${orderId}`, { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" }).then((r) => r.json()).catch(() => null);
  const paidRupees = order?.amount_paid ? order.amount_paid / 100 : order?.amount ? order.amount / 100 : 0;

  e.payId = payId;
  e.paymentStatus = "paid";
  e.paidAt = new Date();
  e.paidOnline = (e.paidOnline || 0) + paidRupees;
  e.amount = (e.amount || 0) + paidRupees;
  await e.save();
  await notifyNewEnquiry({ ...e.toObject(), source: "online payment", message: `✅ Paid online ₹${paidRupees.toLocaleString("en-IN")} (Razorpay ${payId})` }).catch(() => {});
  return NextResponse.json({ ok: true, paid: paidRupees });
}
