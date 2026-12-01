import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import ServiceEnquiry from "@/components/services/ServiceEnquiry";
import EnquireBtn from "@/components/services/EnquireBtn";
import { ServiceIcon } from "@/components/services/ServiceIcon";
import { ServicesStrip } from "@/components/home/HomeV2";
import { getSettings } from "@/lib/data";
import { getServices } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Holiday Services — Tours, Airport Transfer, Boating, Tickets, Visa, Functions & Wedding Stay",
  description: "SS Residency Holiday Homes, Thiruvalla: tour packages, airport pick & drop, houseboat & boating, ticket booking, visa services, sightseeing, mini functions and wedding stays — all at one place.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [s, SERVICES] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <PageHero eyebrow="Our Services" title="Stay, Travel, Celebrate & Explore" image={s.images.pageServices.src} alt={s.images.pageServices.alt} />
      <ServicesStrip overlap={false} services={SERVICES} base="/services" />
      <section className="wrap" style={{ paddingBottom: 30 }}>
        {SERVICES.map((sv, i) => (
          <article key={sv.slug} id={sv.slug} className="svrow">
            <div className="svimg rv">
              <Image src={sv.image.src} alt={sv.image.alt} fill sizes="(min-width:900px) 45vw, 100vw" style={{ objectFit: "cover" }} />
              <span className="rep" style={{ left: "auto", right: 12, top: 12, bottom: "auto" }}>Representative image</span>
            </div>
            <div className="svtx rv" style={{ "--d": 1 } as React.CSSProperties}>
              <span className="ic"><ServiceIcon name={sv.icon} size={28} /></span>
              <span className="eyl">SERVICE {String(i + 1).padStart(2, "0")}</span>
              <h2 style={{ marginTop: 8 }}>{sv.title}</h2>
              <p>{sv.description}</p>
              <ul>{sv.includes.map((x) => <li key={x}><CheckCircle2 size={17} /> {x}</li>)}</ul>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <EnquireBtn slug={sv.slug} />
                {sv.slug === "tour-packages" && <Link href="/tour-packages" className="btn line" style={{ borderRadius: 999 }}>See packages</Link>}
                {sv.slug === "wedding-stay" && <Link href="/accommodation" className="btn line" style={{ borderRadius: 999 }}>See rooms</Link>}
              </div>
            </div>
          </article>
        ))}
      </section>
      <section className="band" id="service-enquiry" style={{ scrollMarginTop: 90, background: "#EFE8D6" }}>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <div style={{ textAlign: "center", marginBottom: 26 }}>
            <span className="eyc">REQUEST A SERVICE</span>
            <h2 className="h2c">Tell us what you need</h2>
            <p className="lede" style={{ margin: "10px auto 0" }}>Choose a service and share a few details. Our hosts will call or WhatsApp you with the plan and charges.</p>
          </div>
          <ServiceEnquiry whatsapp={s.whatsapp} services={SERVICES} />
        </div>
      </section>
    </>
  );
}
