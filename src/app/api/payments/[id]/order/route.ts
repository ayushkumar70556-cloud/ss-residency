/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { quoteFor, razorpayReady, createRazorpayOrder } from "@/lib/payment";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { User } from "@/lib/models";
import { ownBooking } from "../shared";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!rateLimit("payorder:" + clientIp(req), 10, 10 * 60_000)) return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  if (!razorpayReady()) return NextResponse.json({ error: "Online payment is not switched on yet." }, { status: 503 });
  const e = await ownBooking(params.id);
  if (!e) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  if (e.status === "cancelled") return NextResponse.json({ error: "This booking was cancelled." }, { status: 400 });
  const q = await quoteFor(e);
  if (!q.priced || !q.enabled) return NextResponse.json({ error: "The price for this stay is not set yet. Our hosts will share it with you." }, { status: 400 });
  if (q.payNow <= 0) return NextResponse.json({ error: "Nothing to pay — this booking is already paid." }, { status: 400 });

  const ref = String(e._id);
  const order = await createRazorpayOrder(q.payNow, `ssr_${ref.slice(-10)}`, { booking: ref, room: String(e.accommodation || "") });
  e.payOrderId = order.id;
  e.paymentStatus = "pending";
  await e.save();
  const u = await User.findById(e.user).select("name email phone").lean<Record<string, any>>();
  return NextResponse.json({
    keyId: process.env.RAZORPAY_KEY_ID,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    description: `${e.accommodation} · ${q.nights} night${q.nights > 1 ? "s" : ""}`,
    prefill: { name: u?.name || e.fullName || "", email: u?.email || e.email || "", contact: u?.phone || e.phone || "" },
  });
}
