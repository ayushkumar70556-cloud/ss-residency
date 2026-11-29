import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
export const hasDb = Boolean(uri && !uri.includes("USER:PASSWORD"));

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as unknown as { _mongoose?: Cache };
const cached: Cache = g._mongoose || (g._mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (!hasDb) throw new Error("MONGODB_URI is not configured");
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri as string, { bufferCommands: false, serverSelectionTimeoutMS: 8000 });
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
}
