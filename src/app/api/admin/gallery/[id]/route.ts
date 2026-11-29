import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { GalleryImage } from "@/lib/models";
import { deleteImage } from "@/lib/upload";

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await connectDB();
  const doc = await GalleryImage.findByIdAndDelete(params.id);
  if (doc) await deleteImage(doc.publicId || undefined);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
