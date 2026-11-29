import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Enquiry, User } from "@/lib/models";

export const dynamic = "force-dynamic";

/** Guests who created an account on the website (passwords are never returned). */
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const [users, counts] = await Promise.all([
    User.find().sort({ createdAt: -1 }).limit(1000).select("name email phone createdAt").lean(),
    Enquiry.aggregate([{ $match: { user: { $ne: null } } }, { $group: { _id: "$user", count: { $sum: 1 } } }]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  return NextResponse.json({ items: users.map((u) => ({ ...u, bookings: map.get(String(u._id)) || 0 })) });
}
