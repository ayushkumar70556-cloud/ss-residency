import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ENQUIRY_STATUSES, Enquiry, ServiceItem } from "@/lib/models";

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status");
  const type = sp.get("type");
  const q = (sp.get("q") || "").trim().slice(0, 60);
  const filter: Record<string, unknown> = {};
  if (status && status !== "all") filter.status = status;
  if (type === "bookings") filter.source = { $in: ["booking-widget", "room-page", "admin-booking"] };
  if (type === "services") filter.source = { $in: ["service", "admin-service"] };
  if (type === "messages") filter.source = "contact-form";
  if (sp.get("paid") === "1") filter.amount = { $gt: 0 };
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }, { accommodation: rx }, { serviceName: rx }];
  }
  const items = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  return NextResponse.json({ items });
}

/** Owner adds a request by hand (phone call, walk-in, WhatsApp). */
const date = z.string().trim().max(20).optional().or(z.literal(""));
const addSchema = z.object({
  kind: z.enum(["booking", "service"]),
  fullName: z.string().trim().min(2, "Enter the guest's name").max(120),
  phone: z.string().trim().min(6, "Enter a phone number").max(30),
  email: z.string().trim().max(160).email("Email looks wrong").optional().or(z.literal("")),
  service: z.string().trim().max(80).optional().or(z.literal("")),
  accommodation: z.string().trim().max(120).optional().or(z.literal("")),
  checkIn: date,
  checkOut: date,
  guests: z.coerce.number().int().min(0).max(100).optional(),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  status: z.enum(ENQUIRY_STATUSES).default("new"),
  amount: z.coerce.number().min(0).max(10000000).optional(),
});

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const p = addSchema.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message || "Please check the details" }, { status: 422 });
  const v = p.data;
  await connectDB();
  let serviceName = "";
  if (v.kind === "service") {
    if (!v.service) return NextResponse.json({ error: "Choose a service" }, { status: 422 });
    const svc = await ServiceItem.findOne({ slug: v.service }).select("title").lean<{ title: string }>();
    serviceName = svc?.title || v.service;
  }
  const toDate = (s?: string) => { if (!s) return undefined; const d = new Date(s); return isNaN(+d) ? undefined : d; };
  const ci = toDate(v.checkIn), co = toDate(v.checkOut);
  if (ci && co && co < ci) return NextResponse.json({ error: "End date is before start date" }, { status: 422 });
  const item = await Enquiry.create({
    source: v.kind === "booking" ? "admin-booking" : "admin-service",
    service: v.kind === "service" ? v.service : "",
    serviceName,
    fullName: v.fullName,
    phone: v.phone,
    email: v.email || undefined,
    accommodation: v.kind === "booking" ? v.accommodation || "No preference" : undefined,
    checkIn: ci,
    checkOut: co,
    guests: v.guests,
    message: v.message || "",
    status: v.status,
    amount: v.amount || 0,
  });
  return NextResponse.json({ item }, { status: 201 });
}
