import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validation";
import { connectDB, hasDb } from "@/lib/db";
import { Admin } from "@/lib/models";
import { createSession, SESSION_COOKIE } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit("login:" + clientIp(req), 5, 15 * 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }
  if (!hasDb) return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  const parsed = loginSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

  await connectDB();
  // First-run bootstrap: if no admin exists yet, create one from ADMIN_EMAIL / ADMIN_PASSWORD env vars
  // (bcrypt-hashed in the DB). After that, env vars are no longer used for login.
  if ((await Admin.estimatedDocumentCount()) === 0) {
    const envEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const envPass = process.env.ADMIN_PASSWORD;
    if (envEmail && envPass && envPass.length >= 10 && parsed.data.email.toLowerCase() === envEmail && parsed.data.password === envPass) {
      await Admin.create({ email: envEmail, passwordHash: await bcrypt.hash(envPass, 12), name: "Owner" });
    }
  }
  const admin = await Admin.findOne({ email: parsed.data.email.toLowerCase() });
  // Constant-ish time: always run a compare
  const ok = await bcrypt.compare(parsed.data.password, admin?.passwordHash || "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!admin || !ok) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

  const token = await createSession({ sub: String(admin._id), email: admin.email });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}
