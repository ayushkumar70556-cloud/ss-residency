import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import crypto from "crypto";

const useCloudinary = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
if (useCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_BYTES = 4 * 1024 * 1024; // Vercel request body limit is ~4.5 MB
// Serverless hosts (Vercel) have a read-only filesystem: store images in MongoDB there.
const useDbStorage = !useCloudinary && (Boolean(process.env.VERCEL) || process.env.IMAGE_STORAGE === "db");

export async function saveImage(file: File): Promise<{ src: string; publicId: string }> {
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error("Only JPG, PNG, WebP or AVIF images are allowed");
  if (file.size > MAX_BYTES) throw new Error("Image must be under 4 MB — please compress it (e.g. squoosh.app)");
  const buffer = Buffer.from(await file.arrayBuffer());

  if (useCloudinary) {
    const res = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "ss-residency", format: "webp", transformation: [{ width: 2400, crop: "limit", quality: "auto" }] }, (err, r) =>
          err || !r ? reject(err) : resolve(r as { secure_url: string; public_id: string })
        )
        .end(buffer);
    });
    return { src: res.secure_url, publicId: res.public_id };
  }

  if (useDbStorage) {
    const { connectDB } = await import("./db");
    const { Media } = await import("./models");
    await connectDB();
    const doc = await Media.create({ data: buffer, type: file.type, size: buffer.length });
    return { src: `/api/media/${doc._id}`, publicId: `db:${doc._id}` };
  }

  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const name = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "images", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), buffer);
  return { src: `/images/uploads/${name}`, publicId: `local:${name}` };
}

export async function deleteImage(publicId?: string) {
  if (!publicId) return;
  try {
    if (publicId.startsWith("db:")) {
      const { connectDB } = await import("./db");
      const { Media } = await import("./models");
      await connectDB();
      await Media.findByIdAndDelete(publicId.slice(3));
    } else if (publicId.startsWith("local:")) {
      const name = path.basename(publicId.slice(6));
      await unlink(path.join(process.cwd(), "public", "images", "uploads", name));
    } else if (useCloudinary) {
      await cloudinary.uploader.destroy(publicId);
    }
  } catch (e) {
    console.error("[upload] delete failed", e);
  }
}
