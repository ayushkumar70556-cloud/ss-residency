import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AccommodationModel } from "@/lib/models";
import { accommodationSchema } from "@/lib/validation";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  const parsed = accommodationSchema.partial().safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  await connectDB();
  const item = await AccommodationModel.findByIdAndUpdate(params.id, parsed.data, { new: true, runValidators: true });
  revalidatePath("/", "layout");
  return item ? NextResponse.json({ item }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await connectDB();
  await AccommodationModel.findByIdAndDelete(params.id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
