import { IMAGES, HERO_SLIDES } from "./images";

export type Img = { src: string; alt: string };
/** Every replaceable picture on the website, with its default and where it appears (shown in admin). */
export const IMAGE_SLOTS = [
  { key: "homeBanner1", label: "Homepage — big banner (shown until the video loads, or if there is no video)", def: IMAGES.backwaters },
  { key: "homeBanner2", label: "Homepage — “Weekend Kerala Escape” banner", def: { src: "/images/banner-weekend.webp", alt: "Representative image: misty tea gardens in Munnar" } },
  { key: "homeExplore", label: "Homepage — “Explore Kerala” card", def: IMAGES.backwaters },
  { key: "homeCta", label: "Homepage — “Plan Your Kerala Experience” band", def: IMAGES.landscape },
  { key: "aboutMain", label: "About section — main photo", def: IMAGES.veranda },
  { key: "aboutSecond", label: "About section — small photo", def: IMAGES.entrance },
  { key: "exploreBand", label: "Explore Kerala band", def: IMAGES.backwaters },
  { key: "pageAbout", label: "About page — top banner", def: IMAGES.garden },
  { key: "pageServices", label: "Services page — top banner", def: IMAGES.landscape },
  { key: "pagePackages", label: "Tour Packages page — top banner", def: IMAGES.backwaters },
  { key: "pageStays", label: "Stays page — top banner", def: IMAGES.bedroom },
  { key: "pageGallery", label: "Gallery page — top banner", def: IMAGES.exterior },
  { key: "pageExplore", label: "Explore Kerala page — top banner", def: IMAGES.landscape },
  { key: "pageContact", label: "Contact page — top banner", def: IMAGES.seating },
  { key: "pageLegal", label: "Policy pages — top banner", def: IMAGES.landscape },
] as const;
export type SlotKey = (typeof IMAGE_SLOTS)[number]["key"];
export type SiteImages = Record<SlotKey, Img> & { heroSlides: Img[] };

export function mergeSiteImages(stored?: Partial<Record<string, unknown>> | null): SiteImages {
  const out = Object.fromEntries(IMAGE_SLOTS.map((s) => [s.key, { ...s.def }])) as Record<SlotKey, Img>;
  const st = (stored || {}) as Record<string, Img | Img[] | undefined>;
  for (const s of IMAGE_SLOTS) {
    const v = st[s.key] as Img | undefined;
    if (v && typeof v.src === "string" && v.src) out[s.key] = { src: v.src, alt: v.alt || s.def.alt };
  }
  const slides = Array.isArray(st.heroSlides) ? (st.heroSlides as Img[]).filter((x) => x && x.src) : [];
  return { ...out, heroSlides: slides.length ? slides : HERO_SLIDES.map((x) => ({ ...x })) };
}
