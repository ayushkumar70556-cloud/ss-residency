import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import ContactSection from "@/components/home/ContactSection";
import { getSettings } from "@/lib/data";
import { IMAGES } from "@/config/images";

export const metadata: Metadata = { title: "Contact", description: "Contact SS Residency Holiday Homes, Kadapra, Thiruvalla, Kerala. Send a booking enquiry, call or WhatsApp us.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero slot="pageContact" eyebrow="Contact" title="Let's Plan Your Stay" image={IMAGES.seating.src} alt={IMAGES.seating.alt} />
      <ContactSection s={s} />
    </>
  );
}
