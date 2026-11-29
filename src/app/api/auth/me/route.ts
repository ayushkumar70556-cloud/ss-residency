import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Lets the public header show "Dashboard" instead of "Login" for a signed-in owner. Never returns secrets. */
export async function GET() {
  const session = await verifySession(cookies().get(SESSION_COOKIE)?.value).catch(() => null);
  return NextResponse.json({ loggedIn: Boolean(session) }, { headers: { "Cache-Control": "no-store" } });
}
