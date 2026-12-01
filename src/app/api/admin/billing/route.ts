import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { BillingDoc } from "@/lib/models";
import { getSettings } from "@/lib/data";
import { computeTotals, customerKey, docSchema, nextNumber } from "@/lib/billing";

export const dynamic = "force-dynamic";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const day = (s: string) => new Date(`${s}T00:00:00+05:30`);

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const sp = new URL(req.url).searchParams;
  const filter: Record<string, unknown> = {};
  const kind = sp.get("kind");
  if (kind === "quote" || kind === "invoice") filter.kind = kind;
  const status = sp.get("status");
  if (status && status !== "all") filter.status = status;
  const q = (sp.get("q") || "").trim().slice(0, 60);
  if (q) filter.$or = [{ number: new RegExp(esc(q), "i") }, { "customer.name": new RegExp(esc(q), "i") }, { "customer.phone": new RegExp(esc(q), "i") }];
  const items = await BillingDoc.find(filter).sort({ date: -1, createdAt: -1 }).limit(500).select("-items -payments -terms -notes").lean();

  // Summary (this financial month, India time) for invoices
  const now = new Date(Date.now() + 5.5 * 3600_000);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - 5.5 * 3600_000);
  const [m] = await BillingDoc.aggregate([
    { $match: { kind: "invoice", status: { $ne: "cancelled" } } },
    { $group: {
      _id: null,
      outstanding: { $sum: "$balance" },
      monthBilled: { $sum: { $cond: [{ $gte: ["$date", monthStart] }, "$total", 0] } },
      monthReceived: { $sum: { $cond: [{ $gte: ["$date", monthStart] }, "$paid", 0] } },
    } },
  ]);
  const openQuotes = await BillingDoc.countDocuments({ kind: "quote", status: { $in: ["draft", "sent"] } });
  return NextResponse.json({ items, summary: { outstanding: m?.outstanding || 0, monthBilled: m?.monthBilled || 0, monthReceived: m?.monthReceived || 0, openQuotes } });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const parsed = docSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: Object.values(parsed.error.flatten().fieldErrors).flat()[0] || parsed.error.issues[0]?.message || "Please check the details" }, { status: 422 });
  await connectDB();
  const d = parsed.data;
  const s = await getSettings();
  const number = await nextNumber(d.kind, d.kind === "quote" ? s.billing.quotePrefix : s.billing.invoicePrefix);
  const totals = computeTotals(d.items, d.discount);
  const doc = await BillingDoc.create({
    ...d, ...totals, number,
    date: day(d.date), dueDate: d.dueDate ? day(d.dueDate) : undefined,
    status: d.kind === "quote" ? d.status && ["draft", "sent", "accepted", "rejected"].includes(d.status) ? d.status : "draft" : "unpaid",
    customerKey: customerKey(d.customer),
    enquiry: d.enquiry || undefined,
  });
  return NextResponse.json({ item: doc }, { status: 201 });
}
