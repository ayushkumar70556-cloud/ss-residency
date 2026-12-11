/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Setting, VideoChunk, VideoFile } from "@/lib/models";

/** All pieces sent → mark complete, set it as the homepage video, remove the previous uploaded one. */
export async function POST(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  if (!isValidObjectId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await connectDB();
  const f = await VideoFile.findById(params.id);
  if (!f) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const have = await VideoChunk.countDocuments({ file: f._id });
  if (have !== f.chunks) return NextResponse.json({ error: `Upload incomplete (${have}/${f.chunks}). Please try again.` }, { status: 400 });
  f.complete = true;
  await f.save();
  const url = `/api/video/${f._id}`;
  const prev = await Setting.findOne({ key: "site" }).select("heroVideo").lean<Record<string, any>>();
  await Setting.findOneAndUpdate({ key: "site" }, { $set: { heroVideo: url } }, { upsert: true });
  await removeOld(prev?.heroVideo, String(f._id));
  revalidatePath("/", "layout");
  return NextResponse.json({ url });
}

async function removeOld(prevUrl: unknown, keep: string) {
  const m = typeof prevUrl === "string" ? prevUrl.match(/^\/api\/video\/([a-f0-9]{24})$/) : null;
  if (m && m[1] !== keep) { await VideoChunk.deleteMany({ file: m[1] }); await VideoFile.deleteOne({ _id: m[1] }); }
  // also clean up abandoned uploads older than a day
  const stale = await VideoFile.find({ complete: false, createdAt: { $lt: new Date(Date.now() - 86400_000) } }).select("_id").lean();
  for (const s of stale) { await VideoChunk.deleteMany({ file: s._id }); await VideoFile.deleteOne({ _id: s._id }); }
}

/** Remove the homepage video (back to the photo slideshow). */
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const { error } = await requireAdmin();
  if (error) return error;
  await connectDB();
  const cur = await Setting.findOne({ key: "site" }).select("heroVideo").lean<Record<string, any>>();
  await Setting.findOneAndUpdate({ key: "site" }, { $set: { heroVideo: "" } });
  if (isValidObjectId(params.id)) await removeOld(cur?.heroVideo, "");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
