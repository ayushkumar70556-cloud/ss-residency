import { z } from "zod";

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date")
  .transform((s) => new Date(s + "T00:00:00"));

const stayDates = <T extends z.ZodRawShape>(shape: T) =>
  z
    .object({ checkIn: dateStr, checkOut: dateStr, ...shape })
    .refine((d) => (d as unknown as { checkIn: Date }).checkIn >= today(), { message: "Check-in cannot be in the past", path: ["checkIn"] })
    .refine((d) => { const x = d as unknown as { checkIn: Date; checkOut: Date }; return x.checkOut > x.checkIn; }, { message: "Check-out must be after check-in", path: ["checkOut"] });

const phone = z.string().trim().regex(/^[+\d][\d\s-]{7,18}$/, "Enter a valid phone number");

export const bookingSchema = stayDates({
  source: z.literal("booking-widget"),
  adults: z.coerce.number().int().min(1).max(20),
  children: z.coerce.number().int().min(0).max(20),
  accommodation: z.string().max(120).optional().default("No preference"),
});

export const contactSchema = stayDates({
  source: z.enum(["contact-form", "room-page"]),
  fullName: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Enter a valid email"),
  phone,
  guests: z.coerce.number().int().min(1).max(50),
  accommodation: z.string().max(120).optional(),
  message: z.string().trim().max(2000).optional().default(""),
});

/** Holiday-service request (tour, airport transfer, boating…). Date is optional. */
export const serviceSchema = z
  .object({
    source: z.literal("service"),
    service: z.string().trim().regex(/^[a-z0-9-]{2,60}$/, "Choose a service"),
    fullName: z.string().trim().min(2, "Please enter your name").max(120),
    email: z.string().trim().email("Enter a valid email"),
    phone,
    checkIn: z.union([dateStr, z.literal("").transform(() => undefined)]).optional(),
    guests: z.coerce.number().int().min(1).max(500),
    message: z.string().trim().max(2000).optional().default(""),
  })
  .refine((d) => !d.checkIn || d.checkIn >= today(), { message: "Date cannot be in the past", path: ["checkIn"] });

export const enquirySchema = z.union([bookingSchema, contactSchema, serviceSchema]);

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone,
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});
export const guestLoginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) });

export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8).max(200) });

export const accommodationSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
  name: z.string().trim().min(2).max(120),
  shortDescription: z.string().max(300).default(""),
  description: z.string().max(4000).default(""),
  capacity: z.string().max(80).default(""),
  amenities: z.array(z.string()).default([]),
  price: z.number().positive().nullable().default(null),
  images: z.array(z.object({ src: z.string().min(1), alt: z.string().min(1).max(200) })).default([]),
  published: z.boolean().default(false),
  verified: z.boolean().default(false),
  order: z.number().int().default(0),
});

export const reviewSchema = z.object({
  name: z.string().trim().min(2).max(80),
  text: z.string().trim().min(10).max(1200),
  rating: z.number().int().min(1).max(5),
  photo: z.string().max(500).optional().default(""),
  source: z.string().max(120).optional().default(""),
  published: z.boolean().default(false),
});

export const settingsSchema = z.object({
  phone: z.string().max(30).optional(),
  whatsapp: z.string().regex(/^\d{8,15}$/, "Digits only, with country code").optional(),
  email: z.string().email().optional(),
  addressLine: z.string().max(200).optional(),
  mapEmbedUrl: z.string().url().refine((u) => u.startsWith("https://www.google.com/maps"), "Must be a Google Maps embed URL").optional(),
  social: z.object({ instagram: z.string().optional(), facebook: z.string().optional(), youtube: z.string().optional() }).optional(),
  amenities: z
    .array(z.object({ key: z.string(), label: z.string(), description: z.string(), icon: z.string(), confirmed: z.boolean() }))
    .optional(),
  offer: z.object({ enabled: z.boolean(), text: z.string().max(200), cta: z.string().max(40), link: z.string().max(200) }).optional(),
  images: z
    .record(z.union([z.object({ src: z.string().trim().max(500), alt: z.string().trim().max(200) }), z.array(z.object({ src: z.string().trim().max(500), alt: z.string().trim().max(200) })).max(8)]))
    .optional(),
  heroVideo: z.string().trim().max(500).refine((v) => v === "" || /^(https:\/\/|\/)[^\s]+$/.test(v), "Use an https:// link or a /videos/… path").optional(),
  billing: z
    .object({
      businessName: z.string().trim().max(120), address: z.string().trim().max(400), phone: z.string().trim().max(40), email: z.string().trim().max(160),
      gstin: z.string().trim().toUpperCase().max(15).refine((v) => v === "" || /^[0-9]{2}[A-Z0-9]{13}$/.test(v), "GSTIN should be 15 characters"),
      stateCode: z.string().trim().max(4), invoicePrefix: z.string().trim().max(10), quotePrefix: z.string().trim().max(10),
      defaultTax: z.coerce.number().min(0).max(40), sac: z.string().trim().max(20),
      bankName: z.string().trim().max(80), accountName: z.string().trim().max(120), accountNumber: z.string().trim().max(30), ifsc: z.string().trim().toUpperCase().max(15), upiId: z.string().trim().max(80),
      terms: z.string().max(2000), footer: z.string().max(300),
    })
    .partial()
    .optional(),
  payment: z
    .object({
      enabled: z.boolean(),
      advancePercent: z.coerce.number().int().min(10).max(100),
      upiId: z.string().trim().max(80).refine((v) => v === "" || /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v), "UPI ID looks wrong (example: name@okhdfcbank)"),
      upiName: z.string().trim().max(60),
    })
    .optional(),
  content: z
    .object({ heroTitle: z.string().max(140), heroSubtitle: z.string().max(300), aboutTitle: z.string().max(140), aboutText: z.string().max(3000) })
    .partial()
    .optional(),
});
