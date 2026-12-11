/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { connectDB, hasDb } from "@/lib/db";
import { GuestRecord, User } from "@/lib/models";
import { getUserSession } from "@/lib/userAuth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { cleanIdNumber, guestDetailsSchema, saveIdPhoto, ID_LABEL } from "@/lib/guestId";

export const dynamic = "force-dynamic";

/** The guest's most recent ID on file (masked; photos are never sent back to the guest). */
export async function GET() {
  const g = await getUserSession();
  if (!g || !hasDb) return NextResponse.json({ record: null });
  await connectDB();
  const r = await GuestRecord.findOne({ user: g.sub, idFront: { $ne: null } }).sort({ createdAt: -1 }).select("fullName address city state pincode nationality idType idNumber createdAt").lean<Record<string, any>>();
  return NextResponse.json({ record: r ? { ...r, idLabel: ID_LABEL[r.idType] } : null });
}

/** Guest uploads their ID before booking a room. multipart/form-data: fields + idFront (+ idBack). */
export async function POST(req: Request) {
  if (!rateLimit("gid:" + clientIp(req), 8, 10 * 60_000)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  const g = await getUserSession();
  if (!g) return NextResponse.json({ error: "Please log in first", loginRequired: true }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: "Invalid upload" }, { status: 400 }); }
  const fields = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  const parsed = guestDetailsSchema.safeParse(fields);
  if (!parsed.success) {
    const issues = parsed.error.flatten().fieldErrors;
    return NextResponse.json({ error: Object.values(issues).flat()[0] || "Please check the details", issues }, { status: 422 });
  }
  try {
    await connectDB();
    const d = parsed.data;
    const idNumber = cleanIdNumber(d.idType, d.idNumber);
    if (!idNumber) return NextResponse.json({ error: "Enter the ID number" }, { status: 422 });
    const idFront = await saveIdPhoto(form.get("idFront"), true);
    const idBack = await saveIdPhoto(form.get("idBack"));
    const u = await User.findById(g.sub).select("phone email").lean<Record<string, any>>();
    const rec = await GuestRecord.create({ ...d, idNumber, idFront, idBack, user: g.sub, phone: d.phone || u?.phone || "", email: d.email || u?.email || "", addedBy: "guest" });
    return NextResponse.json({ ok: true, record: { _id: rec._id, idType: rec.idType, idLabel: ID_LABEL[rec.idType], idNumber: rec.idNumber, fullName: rec.fullName } }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Could not save the ID" }, { status: 400 });
  }
}
