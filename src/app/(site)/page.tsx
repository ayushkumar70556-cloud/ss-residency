import Image from "next/image";
import Hero from "@/components/home/Hero";
import BookingWidget from "@/components/home/BookingWidget";
import AboutSection from "@/components/home/AboutSection";
import Pillars, { Marquee } from "@/components/home/Pillars";
import Stays from "@/components/home/Stays";
import AmenityTiles from "@/components/home/AmenityTiles";
import Gallery from "@/components/home/Gallery";
import Explore from "@/components/home/Explore";
import Testimonials from "@/components/home/Testimonials";
import ContactSection from "@/components/home/ContactSection";
import { ServicesStrip, ExploreAbout, PopularPackages, AmenityBar, PlanCTA } from "@/components/home/HomeV2";
import ServiceEnquiry from "@/components/services/ServiceEnquiry";
import DayEvening from "@/components/home/DayEvening";
import { Tr } from "@/components/i18n/LangProvider";
import SectionHeading from "@/components/ui/SectionHeading";
import { getAccommodations, getGallery, getReviews, getSettings, visibleAmenities } from "@/lib/data";
import { getPackages, getServices } from "@/lib/content";
import { DEMO_MODE, SITE } from "@/config/site";
import { IMAGES } from "@/config/images";

export const revalidate = 300;

export default async function HomePage() {
  const [s, rooms, gallery, reviews, services, packages] = await Promise.all([getSettings(), getAccommodations(), getGallery(), getReviews(), getServices(), getPackages()]);
  const amenities = visibleAmenities(s.amenities);

  return (
    <>
      <Hero subtitle={s.content.heroSubtitle} video={s.heroVideo} videoMobile={s.heroVideoMobile} slides={s.images.heroSlides} />
      <BookingWidget whatsapp={s.whatsapp} rooms={rooms.map((r) => r.name)} />

      <section className="band" id="stays" style={{ paddingTop: "clamp(48px,6vw,80px)", scrollMarginTop: 80 }}>
        <div className="wrap">
          <SectionHeading k={{ eye: "staysEye", title: "staysH", intro: "staysP" }} eyebrow="Accommodation" title="Our Stays" intro="Choose from comfortable, well-kept stays designed for a relaxing visit. Share your dates and we'll help you find the right fit." />
          <Stays rooms={rooms} amenities={s.amenities} whatsapp={s.whatsapp} />
          {DEMO_MODE && <p className="fine">Room categories and rates shown are samples, being finalised with the property owner.</p>}
        </div>
      </section>

      <AmenityBar />
      <ExploreAbout title={s.content.aboutTitle} text={s.content.aboutText} image={s.images.homeExplore} />

      <section className="band tone" id="gallery" style={{ paddingBlock: "clamp(56px,7vw,96px)" }}>
        <div className="wrap">
          <SectionHeading k={{ eye: "galEye", title: "galH" }} eyebrow="Gallery" title="A Glimpse of Your Stay" align="left" />
          <Gallery items={gallery} limit={8} />
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="band" aria-label="Guest experiences">
          <div className="wrap">
            <SectionHeading eyebrow="Guest Experiences" title="Words From Our Guests" />
            <Testimonials reviews={reviews} />
          </div>
        </section>
      )}

      {/* Additional services for staying guests — kept compact; the stay is the main service */}
      <ServicesStrip overlap={false} services={services} base="/services" id="services" eyebrow="ADDITIONAL SERVICES FOR OUR GUESTS" title="We can also arrange" />
      <PopularPackages packages={packages} />

      <section className="band" id="service-enquiry" style={{ scrollMarginTop: 90, background: "#EFE8D6" }}>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <div className="head2"><span className="eyc">REQUEST A SERVICE</span><h2 className="h2c">Tours, Transfers, Boating &amp; More</h2><p className="lede">Staying with us? Choose a service and share a few details. Our hosts will call or WhatsApp you with the plan and charges.</p></div>
          <ServiceEnquiry whatsapp={s.whatsapp} services={services} />
        </div>
      </section>

      <ContactSection s={s} />

      <PlanCTA whatsapp={s.whatsapp} image={s.images.homeCta} />
    </>
  );
}
