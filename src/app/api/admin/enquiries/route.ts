import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Enquiry } from "@/lib/models";

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const status = new URL(req.url).searchParams.get("status");
  const filter = status && status !== "all" ? { status } : {};
  const items = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  return NextResponse.json({ items });
}
