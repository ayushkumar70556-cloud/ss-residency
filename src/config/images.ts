/**
 * REPRESENTATIVE IMAGES ONLY — served locally from /public/images.
 * These are illustrative images used until the owner supplies authentic photographs of
 * SS Residency. The UI labels them "Representative image"; never describe them as actual photos.
 *
 * To upgrade: generate images with the prompts in IMAGE_PROMPTS.md (or use real photos) and
 * save them in /public/images with the SAME file names. Nothing else needs to change.
 */
const im = (file: string, alt: string) => ({ src: `/images/${file}.webp`, alt: `Representative image: ${alt}` });

export const IMAGES = {
  exterior: im("hero-1", "Kerala-style holiday home surrounded by tropical greenery"),
  evening: im("evening-exterior", "home exterior with warm evening lighting"),
  entrance: im("about-porch", "welcoming porch with wooden pillars"),
  veranda: im("about-veranda", "shaded veranda with seating"),
  bedroom: im("room-deluxe", "bedroom with white bedding"),
  bedroomAlt: im("room-premium", "calm guest bedroom with wooden furniture"),
  living: im("gallery-dining", "home-style dining area"),
  seating: im("gallery-veranda", "veranda seating overlooking the garden"),
  garden: im("gallery-garden-path", "tropical garden pathway"),
  backwaters: im("explore-backwaters", "Kerala backwaters with a houseboat"),
  landscape: im("hero-3", "Kerala backwaters at sunset"),
} as const;

export const HERO_SLIDES = [
  im("hero-1", "Kerala-style home with tiled roof at golden hour"),
  im("hero-2", "calm guest bedroom with wooden furniture"),
  im("hero-3", "Kerala backwaters with a traditional houseboat"),
];
