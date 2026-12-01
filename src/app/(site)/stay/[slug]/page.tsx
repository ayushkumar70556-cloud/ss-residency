import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import PageHero from "@/components/ui/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import Stays from "@/components/home/Stays";
import Arrow from "@/components/ui/Arrow";
import { FAQ, LANDINGS } from "@/config/landing";
import { IMAGES } from "@/config/images";
import { getAccommodations, getSettings } from "@/lib/data";
import { SITE } from "@/config/site";

export const revalidate = 300;
export function generateStaticParams() {
  return LANDINGS.map((l) => ({ slug: l.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const l = LANDINGS.find((x) => x.slug === params.slug);
  if (!l) return {};
  return { title: l.title, description: l.description, keywords: l.keywords, alternates: { canonical: `/stay/${l.slug}` }, openGraph: { title: l.title, description: l.description } };
}

export default async function LandingPage({ params }: { params: { slug: string } }) {
  const l = LANDINGS.find((x) => x.slug === params.slug);
  if (!l) return notFound();
  const [rooms, s] = await Promise.all([getAccommodations(), getSettings()]);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      { "@type": "ListItem", position: 2, name: l.title, item: `${SITE.url}/stay/${l.slug}` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([faqLd, crumbs]) }} />
      <PageHero slot="pageStays" eyebrow={l.eyebrow} title={l.h1} image={IMAGES.exterior.src} alt={IMAGES.exterior.alt} />
      <section className="band" style={{ paddingBottom: 30 }}>
        <div className="wrap ab" style={{ alignItems: "start" }}>
          <div className="abt rv">
            <div className="eye">SS RESIDENCY HOLIDAY HOMES</div>
            <h2 className="h2">{l.title}</h2>
            {l.intro.map((p, i) => <p key={i}>{p}</p>)}
            <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Link href="/#booking" className="btn gold mag">Check Availability <Arrow /></Link>
              <a href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hello SS Residency Holiday Homes, I found you while searching for "${l.title}". I would like to enquire about a stay.`)}`} className="btn line" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>
          <div className="faq rv" style={{ "--d": 1 } as React.CSSProperties}>
            <div className="eye">GOOD TO KNOW</div>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <SectionHeading eyebrow="Accommodation" title="Our Stays" intro="Rates are shared personally on enquiry." />
          <Stays rooms={rooms} amenities={s.amenities} whatsapp={s.whatsapp} />
        </div>
      </section>
      <section className="band ctr" style={{ paddingTop: 0 }}>
        <div className="wrap rv">
          <p className="lede">Also see:{" "}
            {LANDINGS.filter((x) => x.slug !== l.slug).map((x, i, arr) => (
              <span key={x.slug}><Link className="ulink" href={`/stay/${x.slug}`}>{x.title}</Link>{i < arr.length - 1 ? " · " : ""}</span>
            ))}
          </p>
        </div>
      </section>
    </>
  );
}
