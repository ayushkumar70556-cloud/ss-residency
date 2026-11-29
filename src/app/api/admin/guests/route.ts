import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { GuestRecord } from "@/lib/models";
import { cleanIdNumber, guestDetailsSchema, saveIdPhoto } from "@/lib/guestId";

export const dynamic = "force-dynamic";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 60);
  const filter = q ? { $or: ["fullName", "phone", "email", "idNumber", "city", "room"].map((f) => ({ [f]: new RegExp(esc(q), "i") })) } : {};
  const items = await GuestRecord.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  return NextResponse.json({ items });
}

/** Owner adds a guest manually (walk-in). multipart/form-data. */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  const fields = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  const parsed = guestDetailsSchema.safeParse(fields);
  if (!parsed.success) return NextResponse.json({ error: Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Please check the details" }, { status: 422 });
  try {
    await connectDB();
    const extra = {
      checkIn: fields.checkIn ? new Date(String(fields.checkIn) + "T00:00:00") : undefined,
      checkOut: fields.checkOut ? new Date(String(fields.checkOut) + "T00:00:00") : undefined,
      room: String(fields.room || "").slice(0, 120),
      adults: Number(fields.adults || 0) || 0,
      children: Number(fields.children || 0) || 0,
      notes: String(fields.notes || "").slice(0, 1000),
    };
    const rec = await GuestRecord.create({
      ...parsed.data, ...extra,
      idNumber: cleanIdNumber(parsed.data.idType, parsed.data.idNumber),
      idFront: await saveIdPhoto(form.get("idFront")),
      idBack: await saveIdPhoto(form.get("idBack")),
      addedBy: "owner",
    });
    return NextResponse.json({ item: rec }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
