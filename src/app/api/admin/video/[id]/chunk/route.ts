/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { VideoChunk, VideoFile } from "@/lib/models";

/** Upload one piece: raw bytes in the body, ?n=<piece number>. */
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const n = Number(new URL(req.url).searchParams.get("n"));
  if (!isValidObjectId(params.id) || !Number.isInteger(n) || n < 0) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  await connectDB();
  const f = await VideoFile.findById(params.id).lean<Record<string, any>>();
  if (!f || f.complete || n >= f.chunks) return NextResponse.json({ error: "Upload not found" }, { status: 404 });
  const data = Buffer.from(await req.arrayBuffer());
  const expected = n === f.chunks - 1 ? f.size - n * f.chunkSize : f.chunkSize;
  if (data.length !== expected) return NextResponse.json({ error: "Piece size mismatch — please retry" }, { status: 400 });
  await VideoChunk.updateOne({ file: f._id, n }, { $set: { data } }, { upsert: true });
  return NextResponse.json({ ok: true });
}
