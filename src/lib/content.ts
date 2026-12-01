import "server-only";
import { connectDB, hasDb } from "./db";
import { PackageItem, ServiceItem } from "./models";
import { SERVICES } from "@/config/services";
import { PACKAGES } from "@/config/packages";

export type ServiceView = { slug: string; title: string; short: string; description: string; includes: string[]; icon: string; image: { src: string; alt: string }; dateLabel: string; peopleLabel: string };
export type PackageView = { slug: string; title: string; duration: string; region: string; image: string | null; baked: boolean; icon: string; tone: string; highlights: string[]; price?: number | null; priceNote?: string };

export const defaultServices = (): ServiceView[] => SERVICES.map((s) => ({ ...s, image: { src: s.image, alt: `Representative image: ${s.title}` } }));
export const defaultPackages = (): PackageView[] => PACKAGES.map((p) => ({ ...p, baked: !!p.baked }));

/** Published services from the database (falls back to the built-in list until the owner edits them). */
export async function getServices(): Promise<ServiceView[]> {
  if (!hasDb) return defaultServices();
  try {
    await connectDB();
    if ((await ServiceItem.estimatedDocumentCount()) === 0) return defaultServices();
    const rows = await ServiceItem.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean();
    return rows.map((r) => ({
      slug: r.slug, title: r.title, short: r.short || "", description: r.description || "", includes: r.includes || [], icon: r.icon || "Sparkles",
      image: r.image?.src ? { src: r.image.src, alt: r.image.alt || r.title } : { src: "/images/hero-3.webp", alt: r.title },
      dateLabel: r.dateLabel || "Preferred date", peopleLabel: r.peopleLabel || "People",
    }));
  } catch { return defaultServices(); }
}

export async function getPackages(): Promise<PackageView[]> {
  if (!hasDb) return defaultPackages();
  try {
    await connectDB();
    if ((await PackageItem.estimatedDocumentCount()) === 0) return defaultPackages();
    const rows = await PackageItem.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean();
    return rows.map((r) => ({
      slug: r.slug, title: r.title, duration: r.duration || "", region: r.region || "", image: r.image?.src || null, baked: !!r.baked,
      icon: r.icon || "Map", tone: r.tone || "linear-gradient(160deg,#9fcf7a,#1d4a2a)", highlights: r.highlights || [],
      price: typeof r.price === "number" && r.price > 0 ? r.price : null, priceNote: r.priceNote || "per person",
    }));
  } catch { return defaultPackages(); }
}

/** First admin visit: copy the built-in lists into the database so they can be edited. */
export async function seedContent() {
  await connectDB();
  if ((await ServiceItem.estimatedDocumentCount()) === 0)
    await ServiceItem.insertMany(defaultServices().map((s, i) => ({ ...s, order: i, published: true })));
  if ((await PackageItem.estimatedDocumentCount()) === 0)
    await PackageItem.insertMany(defaultPackages().map((p, i) => ({ ...p, image: p.image ? { src: p.image, alt: p.title } : undefined, order: i, published: true })));
}
