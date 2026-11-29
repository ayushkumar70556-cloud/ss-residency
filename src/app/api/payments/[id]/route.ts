import { NextResponse } from "next/server";
import { quoteFor } from "@/lib/payment";
import { ownBooking } from "./shared";

export const dynamic = "force-dynamic";

/** What this guest can pay for this booking (calculated from the room price set by the owner). */
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const e = await ownBooking(params.id);
  if (!e) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  const q = await quoteFor(e);
  return NextResponse.json({ ...q, paymentStatus: e.paymentStatus, status: e.status, ref: String(e._id).slice(-6).toUpperCase() });
}
