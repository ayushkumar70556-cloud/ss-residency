import { NextResponse } from "next/server";
import { hasDb } from "@/lib/db";
import { adminStatus } from "@/lib/adminLogin";

export const dynamic = "force-dynamic";
export async function GET() {
  if (!hasDb) return NextResponse.json({ db: false });
  try { return NextResponse.json(await adminStatus()); }
  catch (e) { return NextResponse.json({ db: false, error: (e as Error).message.slice(0, 120) }); }
}
