/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { IdPhoto } from "@/lib/models";

export const dynamic = "force-dynamic";

/** ID-card photo — owner only, never cached by browsers or CDNs. */
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return new NextResponse("Not found", { status: 404 });
  await connectDB();
  const p = await IdPhoto.findById(params.id).lean<Record<string, any>>();
  if (!p) return new NextResponse("Not found", { status: 404 });
  const raw = p.data as unknown as { buffer?: ArrayBufferLike } | Buffer;
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: ArrayBuffer }).buffer);
  return new NextResponse(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) as unknown as BodyInit, {
    headers: { "Content-Type": p.type, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex", "Content-Disposition": "inline" },
  });
}
