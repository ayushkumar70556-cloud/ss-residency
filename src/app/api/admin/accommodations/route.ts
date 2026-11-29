import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AccommodationModel } from "@/lib/models";
import { accommodationSchema } from "@/lib/validation";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  return NextResponse.json({ items: await AccommodationModel.find().sort({ order: 1 }).lean() });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const parsed = accommodationSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  await connectDB();
  if (await AccommodationModel.exists({ slug: parsed.data.slug })) return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
  const item = await AccommodationModel.create(parsed.data);
  revalidatePath("/", "layout");
  return NextResponse.json({ item }, { status: 201 });
}
