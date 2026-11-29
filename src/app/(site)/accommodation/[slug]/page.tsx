import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Users, Tag } from "lucide-react";
import Gallery from "@/components/home/Gallery";
import EnquiryForm from "@/components/home/EnquiryForm";
import SmartImage from "@/components/ui/SmartImage";
import AmenityIcon from "@/components/ui/AmenityIcon";
import DemoNotice from "@/components/ui/DemoNotice";
import { Reveal, TextReveal } from "@/components/ui/Reveal";
import { priceLabel } from "@/lib/format";
import { getAccommodation, getAccommodations, getSettings, visibleAmenities } from "@/lib/data";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getAccommodations()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const room = await getAccommodation(params.slug);
  if (!room) return { title: "Accommodation" };
  return {
    title: `${room.name}`,
    description: `${room.shortDescription} SS Residency Holiday Homes, Kadapra, Thiruvalla.`,
    alternates: { canonical: `/accommodation/${room.slug}` },
    openGraph: { images: room.images[0] ? [{ url: room.images[0].src }] : [] },
  };
}

export default async function RoomPage({ params }: { params: { slug: string } }) {
  const [room, s] = await Promise.all([getAccommodation(params.slug), getSettings()]);
  if (!room) return notFound();
  const amen = visibleAmenities(s.amenities).filter((a) => room.amenities.includes(a.key));
  const hero = room.images[0];

  return (
    <>
      <section className="relative flex h-[75svh] min-h-[480px] items-end overflow-hidden bg-forest-900">
        {hero && <SmartImage src={hero.src} alt={hero.alt} fill priority sizes="100vw" className="animate-kenburns object-cover" representative />}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-charcoal/40" />
        <div className="container-luxe relative z-10 pb-14 md:pb-20">
          <Link href="/accommodation" className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/80 hover:text-gold"><ArrowLeft className="h-4 w-4" /> All accommodation</Link>
          <TextReveal as="h1" text={room.name} className="text-5xl text-white md:text-7xl" />
          <p className="mt-4 max-w-xl text-white/80">{room.shortDescription}</p>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-luxe grid gap-14 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Reveal>
              <div className="flex flex-wrap gap-6 border-b border-forest/10 pb-8 text-sm">
                <span className="flex items-center gap-2 text-charcoal-700"><Users className="h-5 w-5 text-gold-dark" strokeWidth={1.4} /> {room.capacity || "Capacity on request"}</span>
                <span className="flex items-center gap-2 text-charcoal-700"><Tag className="h-5 w-5 text-gold-dark" strokeWidth={1.4} /> {priceLabel(room.price)}</span>
              </div>
              <h2 className="mt-10 text-4xl text-forest">About this stay</h2>
              <p className="mt-5 whitespace-pre-line text-[15.5px] leading-[1.85] text-charcoal-500">{room.description}</p>
            </Reveal>

            {amen.length > 0 && (
              <Reveal delay={0.1}>
                <h2 className="mt-14 text-4xl text-forest">Amenities</h2>
                <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {amen.map((a) => (
                    <li key={a.key} className="flex items-center gap-3 border border-forest/10 bg-white p-4 text-sm text-charcoal-700">
                      <AmenityIcon name={a.icon} className="h-5 w-5 text-gold-dark" /> {a.label}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal delay={0.1}>
              <h2 className="mt-14 mb-8 text-4xl text-forest">Photo gallery</h2>
              <Gallery filters={false} items={room.images.map((im) => ({ ...im, category: "interiors" as const, representative: true }))} />
            </Reveal>
            <DemoNotice>Details for this category are illustrative until confirmed by the property owner.</DemoNotice>
          </div>

          <aside id="enquire" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
            <div className="border-t-2 border-gold bg-white p-6 shadow-card md:p-8">
              <p className="eyebrow">Booking Enquiry</p>
              <h2 className="mt-2 text-3xl text-forest">Enquire about {room.name}</h2>
              <ul className="my-6 space-y-2 text-sm text-charcoal-500">
                {["Personal response from our team", "No online payment required", "Pricing shared on enquiry"].map((t) => (
                  <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold-dark" /> {t}</li>
                ))}
              </ul>
              <EnquiryForm whatsapp={s.whatsapp} source="room-page" accommodation={room.name} compact />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
