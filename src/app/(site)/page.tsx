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
import DayEvening from "@/components/home/DayEvening";
import { Tr } from "@/components/i18n/LangProvider";
import SectionHeading from "@/components/ui/SectionHeading";
import { getAccommodations, getGallery, getReviews, getSettings, visibleAmenities } from "@/lib/data";
import { DEMO_MODE, SITE } from "@/config/site";
import { IMAGES } from "@/config/images";

export const revalidate = 300;

export default async function HomePage() {
  const [s, rooms, gallery, reviews] = await Promise.all([getSettings(), getAccommodations(), getGallery(), getReviews()]);
  const amenities = visibleAmenities(s.amenities);

  return (
    <>
      <Hero title={s.content.heroTitle} subtitle={s.content.heroSubtitle} location={`${SITE.locality}, ${SITE.city}, ${SITE.region}`} />
      <BookingWidget whatsapp={s.whatsapp} rooms={rooms.map((r) => r.name)} />
      <Marquee />
      <AboutSection title={s.content.aboutTitle} text={s.content.aboutText} />
      <Pillars />

      <section className="band" id="stays">
        <div className="wrap">
          <SectionHeading k={{ eye: "staysEye", title: "staysH", intro: "staysP" }} eyebrow="Accommodation" title="Our Stays" intro="Choose from comfortable, well-kept stays designed for a relaxing visit. Share your dates and we'll help you find the right fit." />
          <Stays rooms={rooms} amenities={s.amenities} whatsapp={s.whatsapp} />
          {DEMO_MODE && <p className="fine">Room categories and amenities shown are being finalised with the property owner · rates shared on enquiry</p>}
        </div>
      </section>

      {amenities.length > 0 && (
        <section className="band" style={{ background: "var(--ivd)", paddingBlock: "clamp(64px,8vw,110px)" }} aria-label="Amenities">
          <div className="wrap">
            <SectionHeading k={{ eye: "amenEye", title: "amenH" }} eyebrow="Facilities & Amenities" title="Comfort in Every Detail" />
            <AmenityTiles items={amenities} />
            {DEMO_MODE && <p className="fine">Amenities are illustrative and will be confirmed with the property owner.</p>}
          </div>
        </section>
      )}

      <section className="inter" aria-label="Evenings at SS Residency">
        <div className="pxw" data-par=".18"><Image src={IMAGES.evening.src} alt="" fill sizes="100vw" /></div>
        <div className="q rv"><p><Tr k="quote">Quiet evenings, unhurried mornings, and the simple comfort of feeling at home.</Tr></p><small>KADAPRA · THIRUVALLA</small></div>
      </section>

      <section className="band" aria-label="Day to evening">
        <div className="wrap">
          <SectionHeading k={{ eye: "cmpEye", title: "cmpH", intro: "cmpP" }} eyebrow="Day to evening" title="From Golden Afternoons to Quiet Evenings" intro="Drag the handle to see how the home settles into the evening." />
          <DayEvening />
        </div>
      </section>

      <section className="band tone" id="gallery">
        <div className="wrap">
          <SectionHeading k={{ eye: "galEye", title: "galH" }} eyebrow="Gallery" title="A Glimpse of Your Stay" align="left" />
          <Gallery items={gallery} limit={10} />
        </div>
      </section>

      <Explore />

      {reviews.length > 0 && (
        <section className="band" aria-label="Guest experiences">
          <div className="wrap">
            <SectionHeading eyebrow="Guest Experiences" title="Words From Our Guests" />
            <Testimonials reviews={reviews} />
          </div>
        </section>
      )}

      <ContactSection s={s} />
    </>
  );
}
