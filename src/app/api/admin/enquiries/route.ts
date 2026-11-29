import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Enquiry } from "@/lib/models";

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status");
  const type = sp.get("type");
  const q = (sp.get("q") || "").trim().slice(0, 60);
  const filter: Record<string, unknown> = {};
  if (status && status !== "all") filter.status = status;
  if (type === "bookings") filter.source = { $in: ["booking-widget", "room-page"] };
  if (type === "services") filter.source = "service";
  if (type === "messages") filter.source = "contact-form";
  if (sp.get("paid") === "1") filter.amount = { $gt: 0 };
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }, { accommodation: rx }];
  }
  const items = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  return NextResponse.json({ items });
}
