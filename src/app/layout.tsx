import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Noto_Sans_Devanagari, Noto_Sans_Malayalam, Noto_Serif_Devanagari, Noto_Serif_Malayalam } from "next/font/google";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";
import { SITE } from "@/config/site";
import { IMAGES } from "@/config/images";
import { getSettings } from "@/lib/data";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
// Hindi & Malayalam fonts — only downloaded by the browser when those scripts are on screen
const sansDev = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "600", "700"], variable: "--font-sans-dev", display: "swap", preload: false });
const sansMl = Noto_Sans_Malayalam({ subsets: ["malayalam"], weight: ["400", "600", "700"], variable: "--font-sans-ml", display: "swap", preload: false });
const serifDev = Noto_Serif_Devanagari({ subsets: ["devanagari"], weight: ["500", "600"], variable: "--font-serif-dev", display: "swap", preload: false });
const serifMl = Noto_Serif_Malayalam({ subsets: ["malayalam"], weight: ["500", "600"], variable: "--font-serif-ml", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | Holiday Homes in Kadapra, Thiruvalla, Kerala`, template: `%s | ${SITE.shortName} Thiruvalla` },
  description: SITE.description,
  keywords: SITE.keywords,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE.name,
    title: `${SITE.name} — Kadapra, Thiruvalla`,
    description: SITE.description,
    images: [{ url: IMAGES.exterior.src, width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: { card: "summary_large_image", title: SITE.name, description: SITE.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#12382B", width: "device-width", initialScale: 1 };


export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  // LodgingBusiness structured data — only verified, non-placeholder fields are included.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: SITE.name,
    description: SITE.description,
    url: SITE.url,
    image: IMAGES.exterior.src,
    logo: `${SITE.url}/images/logo-512.png`,
    address: { "@type": "PostalAddress", addressLocality: `${SITE.locality}, ${SITE.city}`, addressRegion: SITE.region, addressCountry: SITE.countryCode },
    ...(s.phone ? { telephone: s.phone } : {}),
    ...(s.email ? { email: s.email } : {}),
  };
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable} ${sansDev.variable} ${sansMl.variable} ${serifDev.variable} ${serifMl.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
