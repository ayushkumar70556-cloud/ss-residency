import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/ui/PageHero";
import AboutSection from "@/components/home/AboutSection";
import Pillars from "@/components/home/Pillars";
import Arrow from "@/components/ui/Arrow";
import { getSettings } from "@/lib/data";
import { IMAGES } from "@/config/images";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about SS Residency Holiday Homes — welcoming holiday homes and guest accommodation in Kadapra, Thiruvalla, Kerala.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero slot="pageAbout" eyebrow="About Us" title="Hospitality, Kerala Style" image={IMAGES.garden.src} alt={IMAGES.garden.alt} />
      <AboutSection title={s.content.aboutTitle} text={s.content.aboutText} cta={false} main={s.images.aboutMain} second={s.images.aboutSecond} />
      <Pillars />
      <section className="band ctr">
        <div className="wrap rv">
          <h2 className="h2">Planning a visit to Thiruvalla?</h2>
          <p className="lede">Tell us your dates and we&apos;ll get back to you with availability and rates.</p>
          <div style={{ marginTop: 30, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            <Link href="/#booking" className="btn gold mag">Book Your Stay <Arrow /></Link>
            <Link href="/accommodation" className="btn line mag">View Our Stays</Link>
          </div>
        </div>
      </section>
    </>
  );
}
