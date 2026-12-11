/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { mergeSiteImages } from "@/config/siteImages";
import { connectDB, hasDb } from "./db";
import { AccommodationModel, GalleryImage, ReviewModel, Setting } from "./models";
import {
  DEFAULT_ACCOMMODATIONS, DEFAULT_AMENITIES, DEFAULT_CONTENT, DEFAULT_OFFER, DEFAULT_GALLERY, DEFAULT_REVIEWS, DEMO_MODE, SITE,
  type Accommodation, type Amenity, type GalleryItem, type Review,
} from "@/config/site";

const plain = <T>(x: unknown): T => JSON.parse(JSON.stringify(x));

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDb) return fallback;
  try {
    await connectDB();
    return await fn();
  } catch (e) {
    console.error("[data] falling back to config:", (e as Error).message);
    return fallback;
  }
}

/** In production (DEMO_MODE=false) only owner-verified listings are shown. */
const visibleRoom = (r: Accommodation) => r.published && (DEMO_MODE || r.verified);

export async function getAccommodations(): Promise<Accommodation[]> {
  const rooms = await safe(async () => {
    const docs = await AccommodationModel.find().sort({ order: 1 }).lean();
    return docs.length ? plain<Accommodation[]>(docs) : DEFAULT_ACCOMMODATIONS;
  }, DEFAULT_ACCOMMODATIONS);
  return rooms.filter(visibleRoom);
}

export async function getAccommodation(slug: string) {
  return (await getAccommodations()).find((r) => r.slug === slug) || null;
}

export async function getGallery(): Promise<GalleryItem[]> {
  return safe(async () => {
    const docs = await GalleryImage.find().sort({ order: 1, createdAt: -1 }).lean();
    return docs.length ? plain<GalleryItem[]>(docs) : DEFAULT_GALLERY;
  }, DEFAULT_GALLERY);
}

/** Only genuine, published reviews. Empty array => section hidden. */
export async function getReviews(): Promise<Review[]> {
  return safe(async () => plain<Review[]>(await ReviewModel.find({ published: true }).sort({ createdAt: -1 }).lean()), DEFAULT_REVIEWS);
}

export async function getSettings() {
  const base = {
    phone: SITE.phone, whatsapp: SITE.whatsapp, email: SITE.email, addressLine: SITE.addressLine,
    mapEmbedUrl: SITE.mapEmbedUrl, social: SITE.social, amenities: DEFAULT_AMENITIES as Amenity[], content: DEFAULT_CONTENT, offer: DEFAULT_OFFER as typeof DEFAULT_OFFER,
    payment: { enabled: true, advancePercent: 100, upiId: "", upiName: "SS Residency" },
    heroVideo: process.env.NEXT_PUBLIC_HERO_VIDEO || "",
    heroVideoMobile: process.env.NEXT_PUBLIC_HERO_VIDEO_MOBILE || "",
    images: mergeSiteImages(null),
    billing: {
      businessName: SITE.name, address: "Kadapra, Thiruvalla, Pathanamthitta, Kerala", phone: SITE.phone, email: SITE.email, gstin: "", stateCode: "32",
      invoicePrefix: "INV", quotePrefix: "QT", defaultTax: 0, sac: "996311",
      bankName: "", accountName: "", accountNumber: "", ifsc: "", upiId: "",
      terms: "Check-in 12:00 PM · Check-out 11:00 AM.\nAdvance paid is adjusted in the final bill.\nCancellation as per our booking policy.",
      footer: "Thank you for staying with us!",
    },
  };
  const s = await safe(async () => plain<Partial<typeof base>>(await Setting.findOne({ key: "site" }).lean<Record<string, any>>()) || {}, {});
  const merged = {
    ...base,
    ...Object.fromEntries(Object.entries(s || {}).filter(([, v]) => v !== undefined && v !== null && v !== "")),
    content: { ...base.content, ...(s?.content || {}) },
    social: { ...base.social, ...(s?.social || {}) },
    offer: { ...base.offer, ...(s?.offer || {}) },
    payment: { ...base.payment, ...(s?.payment || {}) },
    billing: { ...base.billing, ...Object.fromEntries(Object.entries(s?.billing || {}).filter(([, v]) => v !== undefined && v !== null)) },
    heroVideo: s?.heroVideo || base.heroVideo,
    heroVideoMobile: base.heroVideoMobile,
    images: mergeSiteImages(s?.images as Record<string, unknown> | undefined),
  } as typeof base;
  if (!merged.amenities?.length) merged.amenities = base.amenities;
  return merged;
}

export type SiteSettings = Awaited<ReturnType<typeof getSettings>>;

export const visibleAmenities = (list: Amenity[]) => list.filter((a) => DEMO_MODE || a.confirmed);
