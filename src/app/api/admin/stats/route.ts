import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Enquiry, AccommodationModel, GalleryImage, ReviewModel, User } from "@/lib/models";

export const dynamic = "force-dynamic";
const TZ = "Asia/Kolkata";
const IST = 5.5 * 3600_000;
const DAY = 86400_000;

/** Midnight (India time) n days ago, as a real Date. */
const istDay = (daysAgo = 0) => {
  const n = new Date(Date.now() + IST);
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() - daysAgo) - IST);
};
/** First day of the month (India time), m months ago. */
const istMonth = (monthsAgo = 0) => {
  const n = new Date(Date.now() + IST);
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() - monthsAgo, 1) - IST);
};
const pct = (now: number, before: number) => (before > 0 ? Math.round(((now - before) / before) * 100) : null);
const BOOKING = { source: { $in: ["booking-widget", "room-page", "admin-booking"] } };
const PAID = { status: { $ne: "cancelled" }, amount: { $gt: 0 } };
const guestsOf = { $ifNull: ["$guests", { $add: [{ $ifNull: ["$adults", 0] }, { $ifNull: ["$children", 0] }] }] };

export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const range = new URL(req.url).searchParams.get("range") === "30" ? 30 : 7;

  const today = istDay(0), tomorrow = new Date(today.getTime() + DAY);
  const thisMonth = istMonth(0), lastMonth = istMonth(1), sixMonths = istMonth(5);
  const rangeStart = istDay(range - 1), prevStart = istDay(2 * range - 1);

  const [
    totalBookings, bookingsThisMonth, bookingsLastMonth, newCount, byStatus,
    dailyNow, dailyPrev, rooms, roomsPublished, photos, reviews, users,
    guestsAgg, revenueMonths, occupiedNow, recent, upcoming, activity, latestReviews,
  ] = await Promise.all([
    Enquiry.countDocuments(BOOKING),
    Enquiry.countDocuments({ ...BOOKING, createdAt: { $gte: thisMonth } }),
    Enquiry.countDocuments({ ...BOOKING, createdAt: { $gte: lastMonth, $lt: thisMonth } }),
    Enquiry.countDocuments({ status: "new" }),
    Enquiry.aggregate([{ $match: BOOKING }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    Enquiry.aggregate([
      { $match: { ...BOOKING, createdAt: { $gte: rangeStart } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } }, count: { $sum: 1 } } },
    ]),
    Enquiry.aggregate([
      { $match: { ...BOOKING, createdAt: { $gte: prevStart, $lt: rangeStart } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } }, count: { $sum: 1 } } },
    ]),
    AccommodationModel.find().sort({ order: 1, createdAt: 1 }).select("name slug capacity images published price").lean(),
    AccommodationModel.countDocuments({ published: true }),
    GalleryImage.countDocuments(),
    ReviewModel.countDocuments({ published: true }),
    User.countDocuments(),
    Enquiry.aggregate([
      { $match: { ...BOOKING, status: { $in: ["confirmed", "closed"] }, checkIn: { $gte: lastMonth } } },
      { $group: { _id: { $gte: ["$checkIn", thisMonth] }, guests: { $sum: guestsOf } } },
    ]),
    Enquiry.aggregate([
      { $match: PAID },
      { $addFields: { when: { $ifNull: ["$checkIn", "$createdAt"] } } },
      { $match: { when: { $gte: sixMonths } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$when", timezone: TZ } }, sum: { $sum: "$amount" } } },
    ]),
    Enquiry.find({ ...BOOKING, status: "confirmed", checkIn: { $lt: tomorrow }, checkOut: { $gt: today } }).select("accommodation").lean(),
    Enquiry.find(BOOKING).sort({ createdAt: -1 }).limit(6).select("fullName phone checkIn checkOut accommodation status amount guests adults children createdAt").lean(),
    Enquiry.find({ ...BOOKING, status: { $in: ["confirmed", "contacted", "new"] }, checkIn: { $gte: today } }).sort({ checkIn: 1 }).limit(4).select("fullName checkIn accommodation guests adults children status").lean(),
    Enquiry.find().sort({ updatedAt: -1 }).limit(6).select("fullName source status amount accommodation checkIn checkOut createdAt updatedAt").lean(),
    ReviewModel.find().sort({ createdAt: -1 }).limit(2).select("name rating createdAt").lean(),
  ]);

  const st = (k: string) => byStatus.find((x) => x._id === k)?.count || 0;
  const series = (rows: { _id: string; count: number }[], start: Date) =>
    Array.from({ length: range }, (_, i) => {
      const d = new Date(start.getTime() + i * DAY + IST);
      const key = d.toISOString().slice(0, 10);
      return {
        key,
        label: range === 7 ? d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }) : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
        count: rows.find((x) => x._id === key)?.count || 0,
      };
    });

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(istMonth(5 - i).getTime() + IST);
    const key = d.toISOString().slice(0, 7);
    return { key, label: d.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }), sum: revenueMonths.find((x) => x._id === key)?.sum || 0 };
  });
  const revNow = months[5].sum, revPrev = months[4].sum;
  const guestsNow = guestsAgg.find((g) => g._id === true)?.guests || 0;
  const guestsPrev = guestsAgg.find((g) => g._id === false)?.guests || 0;

  // Which rooms are occupied today (confirmed stays covering today, matched by room name)
  const occ = new Map<string, number>();
  for (const o of occupiedNow) { const k = (o.accommodation || "").toLowerCase().trim(); if (k) occ.set(k, (occ.get(k) || 0) + 1); }
  const roomCards = rooms.map((r) => {
    const occupied = Math.min(1, occ.get(r.name.toLowerCase().trim()) || 0);
    return { _id: String(r._id), name: r.name, capacity: r.capacity, image: r.images?.[0]?.src || "", published: r.published, occupied };
  });
  const totalRooms = rooms.length;
  const occupiedRooms = roomCards.filter((r) => r.occupied).length;

  // A simple activity feed built from real records
  const feed = [
    ...activity.map((e) => {
      const created = new Date(e.createdAt).getTime(), updated = new Date(e.updatedAt).getTime();
      const isNew = updated - created < 60_000;
      const who = e.fullName || "a guest";
      if (e.source === "contact-form") return { kind: "message", title: `New message from ${who}`, sub: "Contact page", at: e.createdAt };
      if (isNew) return { kind: "booking", title: `New booking from ${who}`, sub: e.accommodation && e.accommodation !== "No preference" ? e.accommodation : "Any room", at: e.createdAt };
      if (e.status === "confirmed" && e.amount) return { kind: "payment", title: `Payment ₹${e.amount.toLocaleString("en-IN")} noted`, sub: who, at: e.updatedAt };
      const word: Record<string, string> = { contacted: "marked as talked to", confirmed: "confirmed", closed: "completed", cancelled: "cancelled", new: "updated" };
      return { kind: e.status, title: `Booking ${word[e.status] || "updated"} — ${who}`, sub: e.accommodation || "", at: e.updatedAt };
    }),
    ...latestReviews.map((r) => ({ kind: "review", title: `Review added (${r.rating}★)`, sub: r.name, at: r.createdAt })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 5);

  return NextResponse.json({
    range,
    totalBookings,
    bookingsChange: pct(bookingsThisMonth, bookingsLastMonth),
    newCount,
    totalRooms,
    roomsPublished,
    occupiedRooms,
    availableRooms: totalRooms - occupiedRooms,
    occupancy: totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
    guestsMonth: guestsNow,
    guestsChange: pct(guestsNow, guestsPrev),
    revenueMonth: revNow,
    revenueChange: pct(revNow, revPrev),
    months,
    photos,
    reviews,
    users,
    status: { confirmed: st("confirmed"), pending: st("new") + st("contacted"), completed: st("closed"), cancelled: st("cancelled") },
    days: series(dailyNow, rangeStart),
    prevDays: series(dailyPrev, prevStart),
    recent,
    upcoming,
    feed,
    roomCards: roomCards.slice(0, 6),
  });
}
