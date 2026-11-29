/**
 * Holiday services offered by SS Residency (list given by the property owner).
 * Descriptions are general — no prices, partners or timings are promised; details are shared on enquiry.
 */
export type Service = {
  slug: string;
  title: string;
  short: string;
  description: string;
  includes: string[];
  icon: string; // lucide icon name
  image: string;
  dateLabel: string; // what the date field means for this service
  peopleLabel: string;
};

export const SERVICES: Service[] = [
  {
    slug: "tour-packages",
    title: "Tour Packages",
    short: "Kerala trips planned around your stay — backwaters, hills and heritage.",
    description: "Tell us how many days you have and what you enjoy. Our hosts help you plan a Kerala trip that starts and ends at your stay, with travel arranged for your group.",
    includes: ["Day trips and multi-day tours", "Backwaters, hill stations, beaches and temples", "Plans for families, couples and groups", "Vehicle with driver on request"],
    icon: "Map",
    image: "/images/hero-3.webp",
    dateLabel: "Tour start date",
    peopleLabel: "Travellers",
  },
  {
    slug: "airport-transfer",
    title: "Airport Pick & Drop",
    short: "Comfortable transfers between the airport and SS Residency.",
    description: "Arrive without the stress of finding a taxi. Share your flight details and we arrange a pick-up or drop for your group, including from Kochi (COK) and Thiruvananthapuram (TRV) airports.",
    includes: ["Pick-up and drop to Kochi or Trivandrum airport", "Railway station transfers (Thiruvalla, Chengannur)", "Cars sized for your group and luggage", "Help with late-night arrivals"],
    icon: "Plane",
    image: "/images/gallery-exterior.webp",
    dateLabel: "Arrival / pick-up date",
    peopleLabel: "Passengers",
  },
  {
    slug: "boating",
    title: "Boating Services",
    short: "Houseboat and shikara rides on Kerala's backwaters.",
    description: "Experience the backwaters the Kerala way. We help you book houseboat stays, day cruises and shikara rides on the nearby backwaters.",
    includes: ["Houseboat day cruise or overnight stay", "Shikara and country-boat rides", "Sunset rides", "Help choosing the right boat for your group"],
    icon: "Sailboat",
    image: "/images/explore-backwaters.webp",
    dateLabel: "Ride date",
    peopleLabel: "People",
  },
  {
    slug: "ticket-booking",
    title: "Ticket Booking",
    short: "Train, bus and flight tickets booked for you.",
    description: "Save time during your holiday. Tell us where and when you want to travel, and we help you book train, bus or flight tickets.",
    includes: ["Train tickets", "Bus tickets", "Flight tickets", "Entry tickets for attractions where available"],
    icon: "Ticket",
    image: "/images/hero-2.webp",
    dateLabel: "Travel date",
    peopleLabel: "Travellers",
  },
  {
    slug: "visa-services",
    title: "Visa Services",
    short: "Guidance and help with your visa paperwork.",
    description: "Planning travel abroad or helping family visit? We guide you through the visa process and help you prepare and submit the paperwork.",
    includes: ["Tourist and visit visa guidance", "Document checklist and form filling help", "Appointment booking support", "Follow-up on your application"],
    icon: "FileCheck2",
    image: "/images/about-veranda.webp",
    dateLabel: "Planned travel date",
    peopleLabel: "Applicants",
  },
  {
    slug: "sightseeing",
    title: "Sightseeing",
    short: "Local sightseeing around Thiruvalla and Pathanamthitta.",
    description: "Discover temples, churches, rivers and village life around Thiruvalla. We arrange a vehicle and plan a route that fits your time.",
    includes: ["Half-day and full-day local trips", "Temples, churches and heritage spots", "Riverside and village experiences", "Vehicle with a local driver"],
    icon: "Binoculars",
    image: "/images/hero-1.webp",
    dateLabel: "Sightseeing date",
    peopleLabel: "People",
  },
  {
    slug: "mini-function",
    title: "Mini Functions",
    short: "Small celebrations — birthdays, get-togethers and family events.",
    description: "Host a small, warm celebration at a homely place. Tell us about your event and we help with the space and the arrangements.",
    includes: ["Birthdays and anniversaries", "Family get-togethers", "Small private parties", "Help with food and decoration on request"],
    icon: "PartyPopper",
    image: "/images/gallery-garden-path.webp",
    dateLabel: "Event date",
    peopleLabel: "Guests",
  },
  {
    slug: "wedding-stay",
    title: "Wedding Stay",
    short: "Comfortable stays for wedding families and guests.",
    description: "Coming to Thiruvalla for a wedding? We host the wedding family and their guests together, close to the venues, with rooms and help arranged for everyone.",
    includes: ["Group rooms for wedding families", "Stays for outstation guests", "Transport to and from the venue", "Early check-in / late check-out on request"],
    icon: "Gem",
    image: "/images/evening-exterior.webp",
    dateLabel: "Wedding / check-in date",
    peopleLabel: "Guests",
  },
];

export const SERVICE_SLUGS = SERVICES.map((s) => s.slug) as [string, ...string[]];
export const serviceTitle = (slug?: string | null) => SERVICES.find((s) => s.slug === slug)?.title || "";
