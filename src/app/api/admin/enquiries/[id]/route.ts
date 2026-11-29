import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Enquiry, ENQUIRY_STATUSES } from "@/lib/models";

const patch = z.object({ status: z.enum(ENQUIRY_STATUSES).optional(), notes: z.string().max(2000).optional(), amount: z.coerce.number().min(0).max(10000000).optional() });

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  const parsed = patch.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 422 });
  await connectDB();
  const item = await Enquiry.findByIdAndUpdate(params.id, parsed.data, { new: true });
  return item ? NextResponse.json({ item }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await connectDB();
  await Enquiry.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
