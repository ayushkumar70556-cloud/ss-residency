/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import crypto from "crypto";
import { AccommodationModel } from "./models";
import { getSettings } from "./data";

/**
 * Online payments with Razorpay (cards, UPI, net-banking, wallets).
 * Turned on automatically when RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set in Vercel.
 * The amount is ALWAYS calculated here on the server from the room price in the database —
 * the browser never decides how much is charged.
 */
export const razorpayReady = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
/** Demo payments (no money moves) — only while the site is in demo mode and no real payment method is set up. */
export const demoPayments = (upiId?: string) => process.env.NEXT_PUBLIC_DEMO_MODE === "true" && !razorpayReady() && !upiId;

type EnqLike = { accommodation?: string | null; checkIn?: Date | null; checkOut?: Date | null; amount?: number | null; paidOnline?: number | null };

export async function quoteFor(e: EnqLike) {
  const settings = await getSettings();
  const pay = settings.payment;
  const upi = pay.upiId ? { id: pay.upiId, name: pay.upiName || "SS Residency" } : null;
  const base = { enabled: pay.enabled !== false, razorpay: razorpayReady(), upi, demo: demoPayments(pay.upiId) };
  if (!e.checkIn || !e.checkOut || !e.accommodation || e.accommodation === "No preference") return { ...base, priced: false as const, reason: "room" as const };
  const nights = Math.round((+new Date(e.checkOut) - +new Date(e.checkIn)) / 86400_000);
  const room = await AccommodationModel.findOne({ name: e.accommodation }).select("price name").lean<Record<string, any>>();
  if (!room?.price || room.price <= 0 || nights < 1) return { ...base, priced: false as const, reason: "price" as const };
  const total = room.price * nights;
  const advancePercent = Math.min(100, Math.max(10, pay.advancePercent || 100));
  const due = Math.round((total * advancePercent) / 100);
  const already = e.paidOnline || 0;
  return { ...base, priced: true as const, price: room.price, nights, total, advancePercent, payNow: Math.max(0, due - already), paid: already };
}

export async function createRazorpayOrder(amountRupees: number, receipt: string, notes: Record<string, string>) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: Math.round(amountRupees * 100), currency: "INR", receipt: receipt.slice(0, 40), notes }),
    cache: "no-store",
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok || !d.id) throw new Error(d?.error?.description || "Could not start the payment");
  return d as { id: string; amount: number; currency: string };
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "").update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(signature || "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
