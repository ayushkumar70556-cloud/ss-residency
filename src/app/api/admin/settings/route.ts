import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Setting } from "@/lib/models";
import { settingsSchema } from "@/lib/validation";
import { getSettings } from "@/lib/data";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  return NextResponse.json({ settings: await getSettings() });
}

export async function PUT(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const parsed = settingsSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid data", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  await connectDB();
  const set: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if ((k === "content" || k === "billing") && v) for (const [ck, cv] of Object.entries(v)) set[`${k}.${ck}`] = cv;
    else if (v !== undefined) set[k] = v;
  }
  await Setting.findOneAndUpdate({ key: "site" }, { $set: set }, { upsert: true });
  revalidatePath("/", "layout");
  return NextResponse.json({ settings: await getSettings() });
}
