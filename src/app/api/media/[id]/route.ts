import { isValidObjectId } from "mongoose";
import { connectDB, hasDb } from "@/lib/db";
import { Media } from "@/lib/models";

/** Serves images stored in MongoDB (uploads on Vercel without Cloudinary). Cached for a year — ids never change. */
export async function GET(_: Request, { params }: { params: { id: string } }) {
  if (!hasDb || !isValidObjectId(params.id)) return new Response("Not found", { status: 404 });
  await connectDB();
  const m = await Media.findById(params.id).lean();
  if (!m) return new Response("Not found", { status: 404 });
  // .lean() returns BSON Binary — normalise to a Buffer
  const raw = m.data as unknown as { buffer?: ArrayBufferLike } | Buffer;
  const buf = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: ArrayBuffer }).buffer);
  return new Response(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength), {
    headers: { "Content-Type": m.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
