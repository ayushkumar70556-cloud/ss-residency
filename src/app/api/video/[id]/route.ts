/* eslint-disable @typescript-eslint/no-explicit-any */
import { isValidObjectId } from "mongoose";
import { connectDB, hasDb } from "@/lib/db";
import { VideoChunk, VideoFile } from "@/lib/models";

/**
 * Streams an uploaded video with HTTP Range support. Each response is at most one stored piece
 * (≈2.5 MB) — browsers simply ask for the next range — so it stays within serverless limits.
 */
export async function GET(req: Request, { params }: { params: { id: string } }) {
  if (!hasDb || !isValidObjectId(params.id)) return new Response("Not found", { status: 404 });
  await connectDB();
  const f = await VideoFile.findById(params.id).lean<Record<string, any>>();
  if (!f || !f.complete) return new Response("Not found", { status: 404 });
  const size = f.size, cs = f.chunkSize;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  let startB = m && m[1] ? Number(m[1]) : 0;
  let endB = m && m[2] ? Number(m[2]) : size - 1;
  if (m && !m[1] && m[2]) { startB = Math.max(0, size - Number(m[2])); endB = size - 1; }
  if (startB >= size || startB > endB) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  const n = Math.floor(startB / cs);
  endB = Math.min(endB, (n + 1) * cs - 1, size - 1); // never cross one stored piece
  const chunk = await VideoChunk.findOne({ file: f._id, n }).lean<Record<string, any>>();
  if (!chunk) return new Response("Not found", { status: 404 });
  const raw = chunk.data as unknown as Buffer | { buffer: ArrayBuffer };
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: ArrayBuffer }).buffer);
  const part = buf.subarray(startB - n * cs, endB - n * cs + 1);
  return new Response(new Uint8Array(part.buffer, part.byteOffset, part.byteLength) as unknown as BodyInit, {
    status: 206,
    headers: {
      "Content-Type": f.type,
      "Content-Length": String(part.byteLength),
      "Content-Range": `bytes ${startB}-${endB}/${size}`,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
