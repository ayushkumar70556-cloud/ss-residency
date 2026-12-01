import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { PackageItem } from "@/lib/models";
import { packageInput, firstError } from "@/lib/contentAdmin";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const p = packageInput.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: firstError(p.error) }, { status: 422 });
  await connectDB();
  if (await PackageItem.exists({ slug: p.data.slug, _id: { $ne: params.id } })) return NextResponse.json({ error: "That web name is already used" }, { status: 409 });
  const item = await PackageItem.findByIdAndUpdate(params.id, { $set: p.data }, { new: true });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ item });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await connectDB();
  await PackageItem.findByIdAndDelete(params.id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
