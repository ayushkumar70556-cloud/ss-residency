import { NextResponse } from "next/server";
import { getUserSession } from "@/lib/userAuth";
import { connectDB, hasDb } from "@/lib/db";
import { Enquiry } from "@/lib/models";

export const dynamic = "force-dynamic";

/** A guest's own enquiries (never anyone else's; internal owner notes are not returned). */
export async function GET() {
  const s = await getUserSession();
  if (!s) return NextResponse.json({ error: "Please log in" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ items: [] });
  await connectDB();
  const items = await Enquiry.find({ user: s.sub }).sort({ createdAt: -1 }).limit(100)
    .select("source checkIn checkOut adults children guests accommodation message status createdAt").lean();
  return NextResponse.json({ items });
}
