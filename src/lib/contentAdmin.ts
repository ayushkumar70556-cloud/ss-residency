import "server-only";
import { z } from "zod";

const img = z.object({ src: z.string().trim().min(1).max(500), alt: z.string().trim().max(200).default("") });
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,60}$/, "Short web name: lowercase letters, numbers and dashes");
const lines = z.array(z.string().trim().max(160)).max(12).transform((a) => a.filter(Boolean));

export const serviceInput = z.object({
  slug, title: z.string().trim().min(2).max(80), short: z.string().trim().max(200).default(""), description: z.string().trim().max(1500).default(""),
  includes: lines.default([]), icon: z.string().trim().max(30).default("Sparkles"), image: img.optional().nullable(),
  dateLabel: z.string().trim().max(40).default("Preferred date"), peopleLabel: z.string().trim().max(40).default("People"),
  published: z.boolean().default(true), order: z.coerce.number().int().min(0).max(999).default(0),
});
export const packageInput = z.object({
  slug, title: z.string().trim().min(2).max(80), duration: z.string().trim().max(40).default(""), region: z.string().trim().max(80).default(""),
  image: img.optional().nullable(), baked: z.boolean().default(false), icon: z.string().trim().max(30).default("Map"),
  tone: z.string().trim().max(200).default("linear-gradient(160deg,#9fcf7a 0%,#4f8f3a 45%,#1d4a2a 100%)"),
  highlights: lines.default([]), published: z.boolean().default(true), order: z.coerce.number().int().min(0).max(999).default(0),
  price: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(String(v).replace(/[^0-9.]/g, ""))), z.number().min(0).max(1000000).nullable()).optional(),
  priceNote: z.string().trim().max(40).default("per person"),
});
export const firstError = (e: z.ZodError) => e.issues[0] ? `${e.issues[0].path.join(".") || "Field"}: ${e.issues[0].message}` : "Please check the details";
