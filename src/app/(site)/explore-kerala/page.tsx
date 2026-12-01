import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Explore from "@/components/home/Explore";
import SectionHeading from "@/components/ui/SectionHeading";
import { IMAGES } from "@/config/images";
import { getSettings } from "@/lib/data";

export const revalidate = 300;

export const metadata: Metadata = { title: "Explore Kerala", description: "Discover Kerala's backwaters, culture, landscapes and cuisine during your stay at SS Residency, Thiruvalla.", alternates: { canonical: "/explore-kerala" } };

export default async function ExplorePage() {
  const s = await getSettings();
  return (
    <>
      <PageHero slot="pageExplore" eyebrow="Explore Kerala" title="Beyond Your Stay" image={IMAGES.landscape.src} alt={IMAGES.landscape.alt} />
      <section className="band" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <SectionHeading eyebrow="Experiences" title="Kerala, at Your Own Pace" intro="Ask our hosts for suggestions when you arrive — we're happy to help you plan days out that match your interests. Travel times vary by season and route, so please check before setting out." />
        </div>
      </section>
      <Explore full image={s.images.exploreBand} />
      <div style={{ height: "clamp(64px,8vw,110px)" }} />
    </>
  );
}
