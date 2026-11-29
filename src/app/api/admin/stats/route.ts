import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Enquiry, AccommodationModel, GalleryImage, ReviewModel, User } from "@/lib/models";

export const dynamic = "force-dynamic";
const TZ = "Asia/Kolkata";

/** Start of "today minus n days" and start of this month, in India time. */
function istStart(daysAgo: number) {
  const now = new Date(Date.now() + 5.5 * 3600_000);
  now.setUTCHours(0, 0, 0, 0);
  now.setUTCDate(now.getUTCDate() - daysAgo);
  return new Date(now.getTime() - 5.5 * 3600_000);
}
function istMonthStart() {
  const now = new Date(Date.now() + 5.5 * 3600_000);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - 5.5 * 3600_000);
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const bookingsOnly = { source: { $ne: "contact-form" } };
  const since7 = istStart(6);
  const month = istMonthStart();

  const [totalBookings, newCount, byStatus, daily, rooms, photos, reviews, users, revenue, recent] = await Promise.all([
    Enquiry.countDocuments(bookingsOnly),
    Enquiry.countDocuments({ status: "new" }),
    Enquiry.aggregate([{ $match: bookingsOnly }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    Enquiry.aggregate([
      { $match: { ...bookingsOnly, createdAt: { $gte: since7 } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } }, count: { $sum: 1 } } },
    ]),
    AccommodationModel.countDocuments(),
    GalleryImage.countDocuments(),
    ReviewModel.countDocuments({ published: true }),
    User.countDocuments(),
    Enquiry.aggregate([
      { $match: { status: { $in: ["confirmed", "closed"] }, amount: { $gt: 0 } } },
      { $addFields: { when: { $ifNull: ["$checkIn", "$createdAt"] } } },
      { $match: { when: { $gte: month } } },
      { $group: { _id: null, sum: { $sum: "$amount" } } },
    ]),
    Enquiry.find(bookingsOnly).sort({ createdAt: -1 }).limit(6).select("fullName checkIn checkOut accommodation status createdAt").lean(),
  ]);

  const st = (k: string) => byStatus.find((x) => x._id === k)?.count || 0;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(since7.getTime() + i * 86400_000 + 5.5 * 3600_000);
    const key = d.toISOString().slice(0, 10);
    return { key, label: d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }), count: daily.find((x) => x._id === key)?.count || 0 };
  });

  return NextResponse.json({
    totalBookings,
    newCount,
    rooms,
    photos,
    reviews,
    users,
    revenueMonth: revenue[0]?.sum || 0,
    status: { confirmed: st("confirmed"), pending: st("new") + st("contacted"), completed: st("closed"), cancelled: st("cancelled") },
    days,
    recent,
  });
}
