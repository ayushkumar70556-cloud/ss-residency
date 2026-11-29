import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";
import { connectDB, hasDb } from "@/lib/db";
import { Enquiry } from "@/lib/models";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { notifyNewEnquiry } from "@/lib/notify";

/** Public endpoint: stores a booking/contact ENQUIRY (never a confirmed reservation). */
export async function POST(req: Request) {
  if (!rateLimit("enq:" + clientIp(req), 6, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  // Honeypot
  if (body && typeof body === "object" && (body as Record<string, unknown>).company) {
    return NextResponse.json({ ok: true, stored: false });
  }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  // Owner alert (WhatsApp / webhook) — runs even without a database; never blocks the response for long.
  await notifyNewEnquiry(parsed.data as Record<string, unknown>).catch(() => {});
  if (!hasDb) {
    // No database configured: the client also offers the WhatsApp hand-off.
    return NextResponse.json({ ok: true, stored: false });
  }
  try {
    await connectDB();
    const doc = await Enquiry.create(parsed.data);
    return NextResponse.json({ ok: true, stored: true, id: doc._id }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save your enquiry. Please use WhatsApp or call us." }, { status: 500 });
  }
}
