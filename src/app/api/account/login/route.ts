import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { guestLoginSchema } from "@/lib/validation";
import { hasDb } from "@/lib/db";
import { User } from "@/lib/models";
import { createUserSession, setUserCookie } from "@/lib/userAuth";
import { createSession, SESSION_COOKIE } from "@/lib/auth";
import { checkAdminCredentials } from "@/lib/adminLogin";
import { rateLimit, clientIp } from "@/lib/rate-limit";

/**
 * One login for everyone (the "Login" button on the website):
 *  - owner email + password  → admin session → /admin
 *  - guest email + password  → guest session → back to booking / My Bookings
 */
export async function POST(req: Request) {
  if (!rateLimit("login:" + clientIp(req), 8, 15 * 60_000)) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  if (!hasDb) return NextResponse.json({ error: "Login is not available yet. Please book on WhatsApp." }, { status: 503 });
  const parsed = guestLoginSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  const { email, password } = parsed.data;

  // 1) Owner?
  const admin = await checkAdminCredentials(email, password);
  if (admin) {
    const token = await createSession({ sub: String(admin._id), email: admin.email });
    const res = NextResponse.json({ ok: true, role: "admin", redirect: "/admin" });
    res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
    return res;
  }

  // 2) Guest
  const u = await User.findOne({ email });
  const ok = await bcrypt.compare(password, u?.passwordHash || "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!u || !ok) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  const token = await createUserSession({ sub: String(u._id), name: u.name, email: u.email });
  return setUserCookie(NextResponse.json({ ok: true, role: "guest", user: { name: u.name, email: u.email, phone: u.phone } }), token);
}
