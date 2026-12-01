import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { VideoFile } from "@/lib/models";

const CHUNK = 2.5 * 1024 * 1024;
const MAX = 60 * 1024 * 1024;
const start = z.object({ name: z.string().max(200), type: z.enum(["video/mp4", "video/webm"]), size: z.number().int().positive().max(MAX, "Video is too large (max 60 MB). Please use a shorter or compressed clip.") });

/** Start a video upload: returns the id and the piece size the browser must send. */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const p = start.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message || "Only MP4 or WebM videos" }, { status: 422 });
  await connectDB();
  const f = await VideoFile.create({ ...p.data, chunkSize: CHUNK, chunks: Math.ceil(p.data.size / CHUNK) });
  return NextResponse.json({ id: f._id, chunkSize: CHUNK, chunks: f.chunks });
}
