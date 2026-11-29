import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { getAccommodations } from "@/lib/data";
import { LANDINGS } from "@/config/landing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages = ["", "/about", "/services", "/tour-packages", "/accommodation", "/gallery", "/explore-kerala", "/contact", "/privacy-policy", "/terms", "/booking-policy"];
  const rooms = await getAccommodations();
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, lastModified: now, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...LANDINGS.map((l) => ({ url: `${SITE.url}/stay/${l.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...rooms.map((r) => ({ url: `${SITE.url}/accommodation/${r.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
