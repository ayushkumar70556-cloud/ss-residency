import type { Metadata, Viewport } from "next";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";
import { SITE } from "@/config/site";
import { IMAGES } from "@/config/images";
import { getSettings } from "@/lib/data";

// All fonts load from Google Fonts at runtime (no build-time download); Hindi/Malayalam files are only fetched when those scripts appear.
const FONTS = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,500;1,600&family=Manrope:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Noto+Sans+Malayalam:wght@400;600;700&family=Noto+Serif+Devanagari:wght@500;600&family=Noto+Serif+Malayalam:wght@500;600&display=swap";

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
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
