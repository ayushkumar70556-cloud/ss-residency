/**
 * Suggested Kerala tour packages starting from SS Residency.
 * Sample itineraries — fully customisable; charges are shared on enquiry (no prices published).
 * image: null → an illustrated card is shown until a real photo is added to /public/images.
 */
export type TourPackage = {
  slug: string;
  title: string;
  duration: string;
  region: string;
  image: string | null;
  /** true when the photo already has the title, duration and logo designed into it */
  baked?: boolean;
  tone: string; // gradient for the illustrated card
  icon: string;
  highlights: string[];
};

export const PACKAGES: TourPackage[] = [
  {
    slug: "munnar-getaway",
    title: "Munnar Getaway",
    duration: "3 Days / 2 Nights",
    region: "Idukki hills",
    image: "/images/pkg-munnar.webp",
    baked: true,
    tone: "linear-gradient(160deg,#9fcf7a 0%,#4f8f3a 45%,#1d4a2a 100%)",
    icon: "Mountain",
    highlights: ["Tea gardens & viewpoints", "Eravikulam National Park", "Mattupetty dam & echo point", "Cool hill-station weather"],
  },
  {
    slug: "athirappilly-tour",
    title: "Athirappilly Tour",
    duration: "2 Days / 1 Night",
    region: "Thrissur",
    image: "/images/pkg-athirappilly.webp",
    baked: true,
    tone: "linear-gradient(160deg,#a8d8d0 0%,#3f8c7a 45%,#143c33 100%)",
    icon: "Droplets",
    highlights: ["Athirappilly waterfalls", "Vazhachal falls", "Forest drive", "Riverside picnic stops"],
  },
  {
    slug: "alleppey-experience",
    title: "Alleppey Experience",
    duration: "2 Days / 1 Night",
    region: "Alappuzha backwaters",
    image: "/images/explore-backwaters.webp",
    tone: "linear-gradient(160deg,#f2c98a 0%,#7f9a55 50%,#1e3f2c 100%)",
    icon: "Sailboat",
    highlights: ["Houseboat cruise", "Village canals by shikara", "Kerala lunch on board", "Sunset on the backwaters"],
  },
  {
    slug: "kovalam-beach-tour",
    title: "Kovalam Beach Tour",
    duration: "3 Days / 2 Nights",
    region: "Thiruvananthapuram",
    image: "/images/pkg-kovalam.webp",
    baked: true,
    tone: "linear-gradient(160deg,#ffb36b 0%,#e0704a 40%,#2b4a5a 100%)",
    icon: "Sunset",
    highlights: ["Lighthouse & Hawa beach", "Padmanabhaswamy temple", "Poovar estuary boating", "Seafood & beach evenings"],
  },
];
