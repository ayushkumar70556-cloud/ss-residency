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
import { ServicesStrip, ExploreAbout, PopularPackages, AmenityBar, PlanCTA, ServiceCards } from "@/components/home/HomeV2";
import ServiceEnquiry from "@/components/services/ServiceEnquiry";
import { AppTop, AppBanners, AppServices, AppPackages } from "@/components/home/AppHome";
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
      <AppTop services={services} packages={packages} rooms={rooms.map((r) => ({ name: r.name, slug: r.slug }))} />
      <AppBanners video={s.heroVideo} poster={s.images.homeBanner1} second={s.images.homeBanner2} whatsapp={s.whatsapp} />
      <AppServices services={services} />
      <AppPackages packages={packages} />
      <AmenityBar />
      <ServiceCards services={services} />
      <ExploreAbout title={s.content.aboutTitle} text={s.content.aboutText} image={s.images.homeExplore} />

      <section className="band" id="stays" style={{ paddingTop: "clamp(48px,6vw,80px)" }}>
        <div className="wrap">
          <SectionHeading k={{ eye: "staysEye", title: "staysH", intro: "staysP" }} eyebrow="Accommodation" title="Our Stays" intro="Choose from comfortable, well-kept stays designed for a relaxing visit. Share your dates and we'll help you find the right fit." />
          <Stays rooms={rooms} amenities={s.amenities} whatsapp={s.whatsapp} />
          {DEMO_MODE && <p className="fine">Room categories and rates shown are samples, being finalised with the property owner.</p>}
        </div>
      </section>
      <BookingWidget whatsapp={s.whatsapp} rooms={rooms.map((r) => r.name)} />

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

      <section className="band" id="service-enquiry" style={{ scrollMarginTop: 90, background: "#EFE8D6" }}>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <div className="head2"><span className="eyc">REQUEST A SERVICE</span><h2 className="h2c">Tours, Transfers, Boating &amp; More</h2><p className="lede">Choose a service or tour and share a few details. Our hosts will call or WhatsApp you with the plan and charges.</p></div>
          <ServiceEnquiry whatsapp={s.whatsapp} services={services} />
        </div>
      </section>

      <ContactSection s={s} />

      <PlanCTA whatsapp={s.whatsapp} image={s.images.homeCta} />
    </>
  );
}
