import "server-only";
import { z } from "zod";
import { IdPhoto } from "./models";

export const ID_TYPES = ["aadhaar", "passport", "driving-licence", "voter-id", "other"] as const;
export const ID_LABEL: Record<string, string> = { aadhaar: "Aadhaar", passport: "Passport", "driving-licence": "Driving Licence", "voter-id": "Voter ID", other: "Other ID" };
const MAX_PHOTO = 2.5 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

/** Aadhaar is never stored in full — only the last 4 digits (UIDAI masking guidance). */
export function cleanIdNumber(type: string, raw: string) {
  const v = (raw || "").toUpperCase().replace(/\s+/g, " ").trim();
  if (type === "aadhaar") {
    const digits = v.replace(/\D/g, "");
    if (digits.length !== 12) throw new Error("Aadhaar number must have 12 digits");
    return `XXXX XXXX ${digits.slice(-4)}`;
  }
  if (type === "passport" && !/^[A-Z][0-9]{7}$|^[A-Z0-9]{6,12}$/.test(v.replace(/\s/g, ""))) throw new Error("Enter a valid passport number");
  if (v.length > 0 && v.length < 4) throw new Error("ID number looks too short");
  return v;
}

export const guestDetailsSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the guest's full name").max(120),
  phone: z.string().trim().max(30).optional().default(""),
  email: z.string().trim().max(160).optional().default(""),
  address: z.string().trim().min(5, "Enter the address").max(400),
  city: z.string().trim().max(80).optional().default(""),
  state: z.string().trim().max(80).optional().default(""),
  pincode: z.string().trim().max(12).optional().default(""),
  nationality: z.string().trim().max(60).optional().default("Indian"),
  idType: z.enum(ID_TYPES),
  idNumber: z.string().trim().max(40).optional().default(""),
});

/** Saves one uploaded ID image privately; returns its id (or null when no file). */
export async function saveIdPhoto(file: FormDataEntryValue | null, required = false) {
  if (!file || typeof file === "string" || file.size === 0) {
    if (required) throw new Error("Please add a photo of the ID card");
    return null;
  }
  if (!OK_TYPES.includes(file.type)) throw new Error("ID photo must be a JPG, PNG or WEBP image");
  if (file.size > MAX_PHOTO) throw new Error("ID photo is too large (max 2.5 MB)");
  const doc = await IdPhoto.create({ data: Buffer.from(await file.arrayBuffer()), type: file.type, size: file.size });
  return doc._id;
}
