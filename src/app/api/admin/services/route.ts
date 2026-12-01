import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ServiceItem } from "@/lib/models";
import { seedContent } from "@/lib/content";
import { serviceInput, firstError } from "@/lib/contentAdmin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  await seedContent();
  return NextResponse.json({ items: await ServiceItem.find().sort({ order: 1, createdAt: 1 }).lean() });
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const p = serviceInput.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: firstError(p.error) }, { status: 422 });
  await connectDB();
  if (await ServiceItem.exists({ slug: p.data.slug })) return NextResponse.json({ error: "That web name is already used — change it slightly" }, { status: 409 });
  const item = await ServiceItem.create(p.data);
  revalidatePath("/", "layout");
  return NextResponse.json({ item }, { status: 201 });
}
