import type { Metadata } from "next";
import Image from "next/image";
import { CalendarDays, CheckCircle2, MapPin } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import ServiceEnquiry from "@/components/services/ServiceEnquiry";
import EnquireBtn from "@/components/services/EnquireBtn";
import { ServiceIcon } from "@/components/services/ServiceIcon";
import { getSettings } from "@/lib/data";
import { getPackages, getServices } from "@/lib/content";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Kerala Tour Packages from Thiruvalla",
  description: "Munnar, Athirappilly, Alleppey backwaters and Kovalam beach — Kerala tour packages planned from SS Residency Holiday Homes, Thiruvalla. Customisable; charges on enquiry.",
  alternates: { canonical: "/tour-packages" },
};

export default async function PackagesPage() {
  const [s, PACKAGES, services] = await Promise.all([getSettings(), getPackages(), getServices()]);
  return (
    <>
      <PageHero eyebrow="Tour Packages" title="Popular Kerala Tours" image={s.images.pagePackages.src} alt={s.images.pagePackages.alt} />
      <section className="wrap" style={{ paddingBlock: "clamp(50px,7vw,90px) 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <span className="eyc">PLANNED FROM YOUR STAY</span>
          <h2 className="h2c">Pick a trip — we&apos;ll handle the rest</h2>
          <p className="lede" style={{ margin: "10px auto 0" }}>Sample itineraries with vehicle and planning help. Every package can be changed to suit your days, group and budget.</p>
        </div>
        <div style={{ display: "grid", gap: 22, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
          {PACKAGES.map((p) => (
            <article key={p.slug} id={p.slug} className="rv" style={{ scrollMarginTop: 110, background: "#fff", borderRadius: 22, overflow: "hidden", boxShadow: "0 24px 50px -30px rgba(0,0,0,.45)", border: "1px solid #efe6d2", display: "flex", flexDirection: "column" }}>
              <div style={{ position: "relative", aspectRatio: "16/10", background: p.tone }}>
                {p.image ? (
                  <><Image src={p.image} alt={p.title} fill sizes="(min-width:900px) 33vw, 100vw" style={{ objectFit: "cover" }} />{!p.baked && <span className="rep" style={{ left: "auto", right: 10, top: 10, bottom: "auto" }}>Representative image</span>}</>
                ) : (
                  <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "rgba(255,255,255,.4)" }}><ServiceIcon name={p.icon} size={90} strokeWidth={1.1} /></span>
                )}
              </div>
              <div style={{ padding: "20px 22px 22px", display: "flex", flexDirection: "column", flex: 1 }}>
                <h3 style={{ fontSize: 30, color: "#12382B" }}>{p.title}</h3>
                <p style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", margin: "8px 0 14px", fontSize: 14, color: "#5A615D" }}>
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><CalendarDays size={15} /> {p.duration}</span>
                  <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><MapPin size={15} /> {p.region}</span>
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 20px", display: "grid", gap: 7, fontSize: 14.5 }}>
                  {p.highlights.map((h) => <li key={h} style={{ display: "flex", gap: 8 }}><CheckCircle2 size={16} color="#1f8a4c" style={{ flex: "none", marginTop: 3 }} /> {h}</li>)}
                </ul>
                <div style={{ marginTop: "auto" }}><EnquireBtn slug="tour-packages" label="Enquire for this tour" note={`Package: ${p.title} (${p.duration})`} /></div>
              </div>
            </article>
          ))}
        </div>
        <p className="fine">Want a different route — Thekkady, Varkala, Kumarakom or a temple tour? Ask us and we&apos;ll plan it.</p>
      </section>
      <section className="band" id="service-enquiry" style={{ scrollMarginTop: 90, background: "#EFE8D6" }}>
        <div className="wrap" style={{ maxWidth: 860 }}>
          <div style={{ textAlign: "center", marginBottom: 26 }}>
            <span className="eyc">PLAN YOUR TOUR</span>
            <h2 className="h2c">Send a tour enquiry</h2>
          </div>
          <ServiceEnquiry whatsapp={s.whatsapp} initial="tour-packages" services={services} />
        </div>
      </section>
    </>
  );
}
