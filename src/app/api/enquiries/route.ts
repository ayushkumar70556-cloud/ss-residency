/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { enquirySchema } from "@/lib/validation";
import { connectDB, hasDb } from "@/lib/db";
import { Enquiry } from "@/lib/models";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { notifyNewEnquiry } from "@/lib/notify";
import { getUserSession } from "@/lib/userAuth";
import { User, GuestRecord } from "@/lib/models";
import { getServices } from "@/lib/content";
import { isValidObjectId } from "mongoose";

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
  // Booking requires a guest account so every enquiry has a verified name, phone and email.
  const guest = await getUserSession();
  if (!guest) return NextResponse.json({ error: "Please log in to send a booking enquiry", loginRequired: true }, { status: 401 });
  let profile: { name: string; email: string; phone: string } | null = null;
  if (hasDb) {
    try {
      await connectDB();
      const u = await User.findById(guest.sub).lean<Record<string, any>>();
      if (!u) return NextResponse.json({ error: "Please log in again", loginRequired: true }, { status: 401 });
      profile = { name: u.name, email: u.email, phone: u.phone };
    } catch {}
  }
  // Fill contact details from the account where the form doesn't ask for them (booking widget)
  if (body && typeof body === "object" && profile) {
    const b = body as Record<string, unknown>;
    if (b.source !== "booking-widget") {
      b.fullName = b.fullName || profile.name;
      b.email = b.email || profile.email;
      b.phone = b.phone || profile.phone;
    }
  }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  // Service requests must name a service that exists on the site
  let serviceName = "";
  if (parsed.data.source === "service") {
    const svc = (await getServices()).find((x) => x.slug === (parsed.data as { service: string }).service);
    if (!svc) return NextResponse.json({ error: "Please choose a service from the list" }, { status: 422 });
    serviceName = svc.title;
  }
  // Room bookings need the guest's ID proof on file (uploaded just before, from the booking form)
  const isRoom = parsed.data.source === "booking-widget" || parsed.data.source === "room-page";
  let guestRecordId: string | undefined;
  if (isRoom && hasDb) {
    const gr = (body as Record<string, unknown>).guestRecord;
    if (typeof gr !== "string" || !isValidObjectId(gr)) return NextResponse.json({ error: "Please add your ID proof to book a room", idRequired: true }, { status: 422 });
    await connectDB();
    const rec = await GuestRecord.findOne({ _id: gr, user: guest.sub, idFront: { $ne: null } }).lean<Record<string, any>>();
    if (!rec) return NextResponse.json({ error: "Please add your ID proof to book a room", idRequired: true }, { status: 422 });
    if (rec.enquiry) {
      // ID reused for another stay: a fresh register entry for this stay, same ID photos
      const { _id, enquiry, createdAt, updatedAt, ...copy } = rec as Record<string, unknown>;
      void _id; void enquiry; void createdAt; void updatedAt;
      guestRecordId = String((await GuestRecord.create(copy))._id);
    } else guestRecordId = String(rec._id);
  }
  // Owner alert (WhatsApp / webhook) — runs even without a database; never blocks the response for long.
  const record = { ...parsed.data, ...(profile ? { fullName: (parsed.data as { fullName?: string }).fullName || profile.name, email: (parsed.data as { email?: string }).email || profile.email, phone: (parsed.data as { phone?: string }).phone || profile.phone } : {}), user: guest.sub };
  await notifyNewEnquiry({ ...(record as Record<string, unknown>), serviceName }).catch(() => {});
  if (!hasDb) {
    // No database configured: the client also offers the WhatsApp hand-off.
    return NextResponse.json({ ok: true, stored: false });
  }
  try {
    await connectDB();
    const doc = await Enquiry.create({ ...record, ...(serviceName ? { serviceName } : {}), ...(guestRecordId ? { guestRecord: guestRecordId } : {}) });
    if (guestRecordId) {
      const d = parsed.data as { checkIn?: Date; checkOut?: Date; accommodation?: string; adults?: number; children?: number; guests?: number };
      await GuestRecord.updateOne({ _id: guestRecordId, enquiry: null }, { enquiry: doc._id, checkIn: d.checkIn, checkOut: d.checkOut, room: d.accommodation || "", adults: d.adults ?? d.guests ?? 0, children: d.children ?? 0 }).catch(() => {});
    }
    return NextResponse.json({ ok: true, stored: true, id: doc._id }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not save your enquiry. Please use WhatsApp or call us." }, { status: 500 });
  }
}
