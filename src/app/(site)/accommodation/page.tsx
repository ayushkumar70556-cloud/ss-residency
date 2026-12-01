import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import Stays from "@/components/home/Stays";
import { getAccommodations, getSettings } from "@/lib/data";
import { DEMO_MODE } from "@/config/site";
import { IMAGES } from "@/config/images";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Accommodation",
  description: "Rooms, family stays and holiday home stays at SS Residency, Kadapra, Thiruvalla. Contact us for rates and availability.",
  alternates: { canonical: "/accommodation" },
};

export default async function AccommodationPage() {
  const [rooms, s] = await Promise.all([getAccommodations(), getSettings()]);
  return (
    <>
      <PageHero slot="pageStays" eyebrow="Accommodation" title="Stay in Comfort" image={IMAGES.bedroom.src} alt={IMAGES.bedroom.alt} />
      <section className="band">
        <div className="wrap">
          <SectionHeading eyebrow="Our Stays" title="Find Your Space" intro="Every enquiry is answered personally. Share your dates and group size and we'll recommend the best option." />
          <Stays rooms={rooms} amenities={s.amenities} whatsapp={s.whatsapp} />
          {DEMO_MODE && <p className="fine">Categories, capacities, amenities and pricing are placeholders pending confirmation from the property owner.</p>}
        </div>
      </section>
    </>
  );
}
