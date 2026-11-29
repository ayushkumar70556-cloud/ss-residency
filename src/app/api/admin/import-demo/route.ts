import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AccommodationModel } from "@/lib/models";
import { DEFAULT_ACCOMMODATIONS } from "@/config/site";

/** Copies the demo stay listings into the database so the owner can edit them (skips slugs that already exist). */
export async function POST() {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  let added = 0;
  for (const r of DEFAULT_ACCOMMODATIONS) {
    if (await AccommodationModel.exists({ slug: r.slug })) continue;
    await AccommodationModel.create(r);
    added++;
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ added });
}
