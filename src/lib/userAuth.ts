import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/** Guest (website visitor) sessions — separate cookie and token type from the owner/admin session. */
export const USER_COOKIE = "ssr_user";
const secret = () => {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET must be set (min 32 chars)");
  return new TextEncoder().encode(s);
};

export type GuestSession = { sub: string; name: string; email: string };

export async function createUserSession(u: GuestSession) {
  return new SignJWT({ name: u.name, email: u.email, typ: "guest" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(u.sub)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
}

export async function getUserSession(): Promise<GuestSession | null> {
  const token = cookies().get(USER_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (payload.typ !== "guest" || !payload.sub) return null;
    return { sub: payload.sub, name: String(payload.name || ""), email: String(payload.email || "") };
  } catch {
    return null;
  }
}

export function setUserCookie(res: NextResponse, token: string) {
  res.cookies.set(USER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
