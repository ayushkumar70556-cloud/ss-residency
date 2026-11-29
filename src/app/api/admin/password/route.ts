import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Admin } from "@/lib/models";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(100),
});

export async function POST(req: Request) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0] || "Invalid data";
    return NextResponse.json({ error: msg }, { status: 422 });
  }
  await connectDB();
  const admin = await Admin.findOne({ email: session!.email.toLowerCase() });
  if (!admin) return NextResponse.json({ error: "Admin not found" }, { status: 404 });
  if (!(await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash)))
    return NextResponse.json({ error: "Current password is wrong" }, { status: 400 });
  admin.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await admin.save();
  return NextResponse.json({ ok: true });
}
