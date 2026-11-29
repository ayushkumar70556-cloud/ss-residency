import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ReviewModel } from "@/lib/models";
import { reviewSchema } from "@/lib/validation";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  return NextResponse.json({ items: await ReviewModel.find().sort({ createdAt: -1 }).lean() });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const parsed = reviewSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  await connectDB();
  const item = await ReviewModel.create(parsed.data);
  revalidatePath("/", "layout");
  return NextResponse.json({ item }, { status: 201 });
}
