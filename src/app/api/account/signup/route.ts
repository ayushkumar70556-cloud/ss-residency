import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { signupSchema } from "@/lib/validation";
import { connectDB, hasDb } from "@/lib/db";
import { User } from "@/lib/models";
import { createUserSession, setUserCookie } from "@/lib/userAuth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { isAdminEmail } from "@/lib/adminLogin";

export async function POST(req: Request) {
  if (!rateLimit("signup:" + clientIp(req), 5, 15 * 60_000)) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  if (!hasDb) return NextResponse.json({ error: "Accounts are not available yet. Please book on WhatsApp." }, { status: 503 });
  const parsed = signupSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please check the form", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  await connectDB();
  if ((await isAdminEmail(parsed.data.email)) || (await User.exists({ email: parsed.data.email }))) {
    return NextResponse.json({ error: "An account with this email already exists — please log in.", issues: { email: ["Already registered — log in instead"] } }, { status: 409 });
  }
  const u = await User.create({ name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone, passwordHash: await bcrypt.hash(parsed.data.password, 12) });
  const token = await createUserSession({ sub: String(u._id), name: u.name, email: u.email });
  return setUserCookie(NextResponse.json({ ok: true, user: { name: u.name, email: u.email, phone: u.phone } }, { status: 201 }), token);
}
