import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { saveImage } from "@/lib/upload";

/** Generic image upload for accommodation photos & review photos. */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "File required" }, { status: 422 });
  try {
    return NextResponse.json(await saveImage(file), { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
