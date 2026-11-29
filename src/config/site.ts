/**
 * SS Residency Holiday Homes — central configuration.
 *
 * EVERYTHING marked `verified: false` / `confirmed: false` is DEMO content and must be
 * confirmed by the property owner before publishing. With NEXT_PUBLIC_DEMO_MODE=false,
 * unconfirmed items are automatically hidden from the public site.
 *
 * Once MongoDB is connected and seeded, the admin dashboard becomes the source of truth
 * and this file is only used as a fallback.
 */

export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

export const SITE = {
  name: "SS Residency Holiday Homes",
  shortName: "SS Residency",
  tagline: "Your Peaceful Escape in the Heart of Kerala",
  description:
    "SS Residency Holiday Homes offers comfortable holiday homes and guest accommodation in Kadapra, Thiruvalla, Kerala. Enquire directly for peaceful stays and warm hospitality.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  locality: "Kadapra",
  city: "Thiruvalla",
  region: "Kerala",
  country: "India",
  countryCode: "IN",
  addressLine: "Kadapra, Thiruvalla, Kerala, India",
  // TODO(owner): replace with verified details
  phone: process.env.NEXT_PUBLIC_PHONE || "+919526812345",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "919526812345",
  email: process.env.NEXT_PUBLIC_EMAIL || "ssresidency001@gmail.com",
  // TODO(owner): paste the verified Google Maps embed URL of the property (Share → Embed a map)
  mapEmbedUrl:
    "https://www.google.com/maps?q=Kadapra,+Thiruvalla,+Kerala&output=embed",
  mapVerified: false,
  // TODO(owner): add verified social profiles; empty strings are hidden
  social: { instagram: "", facebook: "", youtube: "" },
  developer: "Ayush Kumar",
  keywords: [
    "holiday homes in Kadapra",
    "holiday homes in Thiruvalla",
    "homestay Thiruvalla",
    "guest accommodation Thiruvalla",
    "SS Residency Thiruvalla",
    "stay near Thiruvalla Kerala",
  ],
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Tour Packages", href: "/tour-packages" },
  { label: "Stays", href: "/accommodation" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
];

/** Seasonal announcement bar (editable in Admin → Settings). Keep it factual — no invented discounts. */
export const DEFAULT_OFFER = {
  enabled: true,
  text: "Planning a festive visit to Kerala? Enquire early for Onam & holiday dates.",
  cta: "Enquire",
  link: "/#booking",
};

export type Accommodation = {
  _id?: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  capacity?: string; // e.g. "Up to 3 guests" — only once verified
  amenities: string[];
  price?: number | null; // per night INR — null => "Contact for Pricing"
  images: { src: string; alt: string }[];
  published: boolean;
  verified: boolean;
  order: number;
};

/** Demo categories. Names, capacities & amenities MUST be confirmed by the owner. */
const img = (f: string, alt: string) => ({ src: `/images/${f}.webp`, alt: `Representative image: ${alt}` });
export const DEFAULT_ACCOMMODATIONS: Accommodation[] = [
  {
    slug: "deluxe-room",
    name: "Deluxe Room",
    shortDescription: "A calm, well-appointed room for a comfortable and relaxing stay — fresh linen, soft light and quiet nights.",
    description:
      "Our Deluxe Room is planned as a quiet retreat after a day of exploring Thiruvalla and its surroundings. Clean linen, a comfortable bed and a relaxed atmosphere make it a simple, restful place to stay. Room details, inclusions and current rates are shared personally on enquiry.",
    amenities: ["wifi", "ac", "private-bathroom", "tv"],
    price: null,
    images: [img("room-deluxe", "deluxe room"), img("hero-2", "guest bedroom"), img("gallery-bedroom", "bedroom")],
    published: true,
    verified: false,
    order: 1,
  },
  {
    slug: "family-stay",
    name: "Family Stay",
    shortDescription: "A spacious stay ideal for families and small groups visiting Thiruvalla, with room for everyone to settle in.",
    description:
      "Visiting family in Thiruvalla or travelling together through Kerala? Our family stay is intended to give everyone space to settle in. Please share your group size when enquiring so we can suggest the best arrangement.",
    amenities: ["wifi", "ac", "family", "private-bathroom"],
    price: null,
    images: [img("room-family", "family room"), img("room-premium", "twin room"), img("gallery-dining", "dining area")],
    published: true,
    verified: false,
    order: 2,
  },
  {
    slug: "holiday-home-stay",
    name: "Holiday Home Stay",
    shortDescription: "A private, home-style stay surrounded by greenery, for guests who prefer their own space.",
    description:
      "For guests who want the feeling of their own home in Kerala, our holiday home stay offers a private, relaxed setting. Availability, facilities and pricing are confirmed directly on enquiry.",
    amenities: ["kitchen", "parking", "family", "wifi"],
    price: null,
    images: [img("room-holiday-home", "holiday home"), img("gallery-exterior", "home exterior"), img("gallery-veranda", "veranda")],
    published: true,
    verified: false,
    order: 3,
  },
];

export type Amenity = { key: string; label: string; description: string; icon: string; confirmed: boolean };

/** Icons map to lucide-react names in components/ui/AmenityIcon.tsx */
export const DEFAULT_AMENITIES: Amenity[] = [
  { key: "wifi", label: "Wi-Fi", description: "Stay connected during your visit", icon: "Wifi", confirmed: false },
  { key: "ac", label: "Air Conditioning", description: "Cool, comfortable rooms", icon: "AirVent", confirmed: false },
  { key: "parking", label: "Parking", description: "Convenient on-site parking", icon: "Car", confirmed: false },
  { key: "family", label: "Family Friendly", description: "Space for families to relax", icon: "Users", confirmed: false },
  { key: "housekeeping", label: "Housekeeping", description: "Clean, well-kept spaces", icon: "Sparkles", confirmed: false },
  { key: "kitchen", label: "Kitchen Facilities", description: "For home-style stays", icon: "CookingPot", confirmed: false },
  { key: "tv", label: "Television", description: "Unwind in the evening", icon: "Tv", confirmed: false },
  { key: "private-bathroom", label: "Private Bathroom", description: "Your own clean bathroom", icon: "ShowerHead", confirmed: false },
];

export type GalleryItem = { _id?: string; src: string; alt: string; category: "exterior" | "bedrooms" | "interiors" | "surroundings"; representative: boolean };

const g = (f: string, alt: string, category: GalleryItem["category"]): GalleryItem => ({ src: `/images/${f}.webp`, alt: `Representative image: ${alt}`, category, representative: true });
export const DEFAULT_GALLERY: GalleryItem[] = [
  g("gallery-exterior", "Kerala-style home exterior", "exterior"),
  g("gallery-bedroom", "guest bedroom", "bedrooms"),
  g("gallery-garden-path", "garden pathway", "surroundings"),
  g("gallery-dining", "dining area", "interiors"),
  g("room-premium", "twin room", "bedrooms"),
  g("gallery-veranda", "veranda seating", "exterior"),
  g("about-veranda", "shaded sit-out", "exterior"),
  g("room-holiday-home", "holiday home", "exterior"),
  g("explore-backwaters", "Kerala backwaters", "surroundings"),
  g("room-deluxe", "deluxe room", "bedrooms"),
];

/** Explore Kerala — general, non-distance claims only. Add verified distances via admin later. */
export const EXPLORE = [
  { icon: "Sailboat", title: "Kerala Backwaters", text: "Slow, mirror-still waterways lined with coconut palms — one of Kerala's most loved experiences." },
  { icon: "Landmark", title: "Around Thiruvalla", text: "Temples, churches and everyday Kerala life, worth exploring at an easy pace." },
  { icon: "Drama", title: "Traditional Culture", text: "Classical art forms and festivals that bring Kerala's living traditions to life." },
  { icon: "Leaf", title: "Local Cuisine", text: "Banana-leaf meals, appam with stew and fresh flavours — taste Kerala as locals do." },
  { icon: "Sprout", title: "Tropical Landscapes", text: "Paddy fields, rivers and endless green — the quiet beauty of central Kerala." },
];

export type Review = { _id?: string; name: string; text: string; rating: number; photo?: string; published: boolean };

/** Leave EMPTY. Only genuine, verified reviews are added through the admin dashboard. */
export const DEFAULT_REVIEWS: Review[] = [];

export const DEFAULT_CONTENT = {
  heroTitle: "A little closer to home.",
  heroSubtitle: "SS Residency Holiday Homes",
  aboutTitle: "Stay a little slower.",
  aboutText:
    "Set in Kadapra, Thiruvalla, SS Residency Holiday Homes welcomes travellers, families and visiting guests looking for a comfortable and peaceful place to stay in Kerala.\n\nWe believe a good stay is about the simple things done well — clean, comfortable spaces, a calm setting and hosts who are genuinely happy to help. Whether you are in town to visit family, attend an occasion, or simply slow down and enjoy Kerala, we would be glad to host you.",
};
