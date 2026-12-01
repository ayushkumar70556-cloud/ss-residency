import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { BillingDoc, GuestRecord } from "@/lib/models";

export const dynamic = "force-dynamic";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Customer suggestions for billing: past bill customers + Guest Register entries. */
export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 60);
  const rx = q ? new RegExp(esc(q), "i") : null;
  const [bills, guests] = await Promise.all([
    BillingDoc.aggregate([
      ...(rx ? [{ $match: { $or: [{ "customer.name": rx }, { "customer.phone": rx }] } }] : []),
      { $sort: { date: -1 } },
      { $group: { _id: "$customerKey", customer: { $first: "$customer" }, docs: { $sum: 1 }, balance: { $sum: { $cond: [{ $and: [{ $eq: ["$kind", "invoice"] }, { $ne: ["$status", "cancelled"] }] }, "$balance", 0] } } } },
      { $limit: 30 },
    ]),
    GuestRecord.find(rx ? { $or: [{ fullName: rx }, { phone: rx }] } : {}).sort({ createdAt: -1 }).limit(20).select("fullName phone email address city state pincode").lean(),
  ]);
  const out = bills.map((b) => ({ key: b._id, ...b.customer, docs: b.docs, balance: b.balance, from: "billing" }));
  const seen = new Set(out.map((c) => (c.phone || "").replace(/\D/g, "").slice(-10) || c.name.toLowerCase()));
  for (const g of guests) {
    const k = (g.phone || "").replace(/\D/g, "").slice(-10) || g.fullName.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ key: "", name: g.fullName, phone: g.phone || "", email: g.email || "", address: [g.address, g.city, g.state, g.pincode].filter(Boolean).join(", "), gstin: "", docs: 0, balance: 0, from: "guest" });
  }
  return NextResponse.json({ items: out });
}
