import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Enquiry, AccommodationModel, GalleryImage, ReviewModel } from "@/lib/models";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const since = new Date();
  since.setDate(since.getDate() - 29);
  since.setHours(0, 0, 0, 0);

  const [total, byStatus, last30, daily, bySource, rooms, photos, reviews] = await Promise.all([
    Enquiry.countDocuments(),
    Enquiry.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Enquiry.countDocuments({ createdAt: { $gte: since } }),
    Enquiry.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Enquiry.aggregate([{ $group: { _id: "$source", count: { $sum: 1 } } }]),
    AccommodationModel.countDocuments(),
    GalleryImage.countDocuments(),
    ReviewModel.countDocuments({ published: true }),
  ]);

  return NextResponse.json({ total, last30, byStatus, daily, bySource, rooms, photos, reviews });
}
