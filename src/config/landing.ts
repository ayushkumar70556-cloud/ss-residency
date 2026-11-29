/**
 * Search-focused landing pages (/stay/<slug>) for the phrases guests actually type.
 * Copy stays factual: no invented distances, prices or claims — "near X" pages can be added
 * once the owner confirms real travel times.
 */
export type Landing = { slug: string; title: string; h1: string; description: string; eyebrow: string; intro: string[]; keywords: string[] };

export const LANDINGS: Landing[] = [
  {
    slug: "homestay-in-thiruvalla",
    eyebrow: "Homestay · Thiruvalla",
    title: "Homestay in Thiruvalla, Kerala",
    h1: "A Homely Stay in Thiruvalla",
    description: "Looking for a homestay in Thiruvalla? SS Residency Holiday Homes in Kadapra offers clean, comfortable, home-style stays. Enquire directly for availability and rates.",
    intro: [
      "SS Residency Holiday Homes is a home-style stay in Kadapra, Thiruvalla — a calm base for guests who want the comfort of a home rather than a busy hotel.",
      "Whether you are visiting family, attending a function, or travelling through central Kerala, share your dates and our hosts will personally confirm availability and rates.",
    ],
    keywords: ["homestay in Thiruvalla", "homestay Thiruvalla Kerala", "home stay Thiruvalla"],
  },
  {
    slug: "holiday-homes-in-kadapra",
    eyebrow: "Holiday Homes · Kadapra",
    title: "Holiday Homes in Kadapra, Thiruvalla",
    h1: "Holiday Homes in Kadapra",
    description: "SS Residency Holiday Homes — comfortable holiday homes in Kadapra, Thiruvalla, Kerala. Private, peaceful stays for families and travellers. Enquire directly.",
    intro: [
      "Set in Kadapra, SS Residency Holiday Homes offers peaceful, private stays surrounded by Kerala's greenery.",
      "Our holiday homes suit families and small groups who prefer their own space. Contact us with your dates to check availability.",
    ],
    keywords: ["holiday homes in Kadapra", "holiday home Kadapra", "Kadapra stay"],
  },
  {
    slug: "family-stay-in-thiruvalla",
    eyebrow: "Family Stays · Thiruvalla",
    title: "Family Stay in Thiruvalla",
    h1: "Comfortable Family Stays in Thiruvalla",
    description: "Family-friendly accommodation in Thiruvalla at SS Residency Holiday Homes, Kadapra. Spacious stays for families and small groups — enquire for rates.",
    intro: [
      "Travelling with family or visiting relatives in Thiruvalla? SS Residency Holiday Homes offers stays designed for everyone to settle in comfortably.",
      "Tell us your group size and dates, and we'll suggest the arrangement that fits best.",
    ],
    keywords: ["family stay Thiruvalla", "family accommodation Thiruvalla", "rooms for family Thiruvalla"],
  },
  {
    slug: "guest-accommodation-thiruvalla",
    eyebrow: "Guest Accommodation · Thiruvalla",
    title: "Guest Accommodation in Thiruvalla for Weddings & Visits",
    h1: "Guest Accommodation in Thiruvalla",
    description: "Need rooms for guests visiting Thiruvalla for a wedding, function or family visit? Enquire with SS Residency Holiday Homes, Kadapra.",
    intro: [
      "Hosting relatives for a wedding or family occasion in Thiruvalla? SS Residency Holiday Homes in Kadapra can be a comfortable place for your guests to stay.",
      "Send us the dates and number of guests — our hosts will reply personally with what is available.",
    ],
    keywords: ["guest accommodation Thiruvalla", "rooms for wedding guests Thiruvalla", "stay in Thiruvalla"],
  },
];

export const FAQ = [
  { q: "How do I book a stay at SS Residency?", a: "Send a booking enquiry on this website or message us on WhatsApp with your dates and number of guests. Our hosts will confirm availability and rates personally." },
  { q: "Are rates shown online?", a: "Rates depend on dates, room type and group size, so we share them on enquiry. There are no hidden online booking fees." },
  { q: "Is my enquiry a confirmed booking?", a: "No — an enquiry is a request. Your stay is confirmed once our team replies and confirms the details with you." },
  { q: "Where is SS Residency located?", a: "We are in Kadapra, Thiruvalla, Kerala. The exact location and directions are shared when you enquire." },
];
