import { NextResponse } from "next/server";
import { USER_COOKIE } from "@/lib/userAuth";
import { SESSION_COOKIE } from "@/lib/auth";

/** Logs out guest and/or owner. */
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
