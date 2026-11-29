import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { GuestRecord, IdPhoto } from "@/lib/models";
import { cleanIdNumber, guestDetailsSchema, saveIdPhoto } from "@/lib/guestId";

/** Update a guest record (multipart). Photos are replaced only when a new file is sent. */
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  const fields = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  const parsed = guestDetailsSchema.safeParse(fields);
  if (!parsed.success) return NextResponse.json({ error: Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Please check the details" }, { status: 422 });
  try {
    await connectDB();
    const rec = await GuestRecord.findById(params.id);
    if (!rec) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const d = parsed.data;
    // Keep the stored (masked) number if the owner didn't type a new one
    const idNumber = d.idNumber && d.idNumber !== rec.idNumber ? cleanIdNumber(d.idType, d.idNumber) : rec.idNumber;
    Object.assign(rec, d, {
      idNumber,
      checkIn: fields.checkIn ? new Date(String(fields.checkIn) + "T00:00:00") : rec.checkIn,
      checkOut: fields.checkOut ? new Date(String(fields.checkOut) + "T00:00:00") : rec.checkOut,
      room: fields.room !== undefined ? String(fields.room).slice(0, 120) : rec.room,
      adults: fields.adults !== undefined ? Number(fields.adults) || 0 : rec.adults,
      children: fields.children !== undefined ? Number(fields.children) || 0 : rec.children,
      notes: fields.notes !== undefined ? String(fields.notes).slice(0, 1000) : rec.notes,
    });
    for (const side of ["idFront", "idBack"] as const) {
      const id = await saveIdPhoto(form.get(side));
      if (id) {
        const old = rec[side];
        rec[side] = id;
        if (old && !(await GuestRecord.exists({ _id: { $ne: rec._id }, $or: [{ idFront: old }, { idBack: old }] }))) await IdPhoto.deleteOne({ _id: old });
      }
    }
    await rec.save();
    return NextResponse.json({ item: rec });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await connectDB();
  const rec = await GuestRecord.findByIdAndDelete(params.id);
  if (rec) {
    for (const pid of [rec.idFront, rec.idBack].filter(Boolean)) {
      const stillUsed = await GuestRecord.exists({ $or: [{ idFront: pid }, { idBack: pid }] });
      if (!stillUsed) await IdPhoto.deleteOne({ _id: pid });
    }
  }
  return NextResponse.json({ ok: true });
}
