/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserSession } from "@/lib/userAuth";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";
import { connectDB, hasDb } from "@/lib/db";
import { User } from "@/lib/models";

export const dynamic = "force-dynamic";

/** Who is signed in? Used by the header and booking forms. Returns only the guest's own profile. */
export async function GET() {
  const [guest, admin] = await Promise.all([getUserSession(), verifySession(cookies().get(SESSION_COOKIE)?.value).catch(() => null)]);
  let user: { name: string; email: string; phone: string } | null = null;
  if (guest && hasDb) {
    try {
      await connectDB();
      const u = await User.findById(guest.sub).lean<Record<string, any>>();
      if (u) user = { name: u.name, email: u.email, phone: u.phone };
    } catch {}
  }
  return NextResponse.json({ user, isAdmin: Boolean(admin) }, { headers: { "Cache-Control": "no-store" } });
}
