import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { GalleryImage } from "@/lib/models";
import { saveImage } from "@/lib/upload";

const CATS = ["exterior", "bedrooms", "interiors", "surroundings"];

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  return NextResponse.json({ items: await GalleryImage.find().sort({ order: 1, createdAt: -1 }).lean() });
}

/** multipart/form-data: file, alt, category, representative */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const form = await req.formData();
  const file = form.get("file");
  const alt = String(form.get("alt") || "").trim();
  const category = String(form.get("category") || "");
  if (!(file instanceof File)) return NextResponse.json({ error: "Image file is required" }, { status: 422 });
  if (alt.length < 3) return NextResponse.json({ error: "Please add descriptive alt text" }, { status: 422 });
  if (!CATS.includes(category)) return NextResponse.json({ error: "Invalid category" }, { status: 422 });
  try {
    const { src, publicId } = await saveImage(file);
    await connectDB();
    const item = await GalleryImage.create({ src, publicId, alt, category, representative: form.get("representative") === "true" });
    revalidatePath("/", "layout");
    return NextResponse.json({ item }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
