"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, BedDouble, CalendarDays, CheckCircle2, Leaf, MapPin, ParkingSquare, PlayCircle, UtensilsCrossed, Wifi } from "lucide-react";
import { chooseService } from "../services/ServiceEnquiry";
import Arrow from "../ui/Arrow";
import type { PackageView } from "@/lib/content";
import { ServiceIcon } from "../services/ServiceIcon";

export function ServicesStrip({ overlap = true, services, base = "", id, eyebrow = "OUR SERVICES", title = "Complete Holiday & Travel Solutions" }: { overlap?: boolean; services: { slug: string; title: string; icon: string }[]; base?: string; id?: string; eyebrow?: string; title?: string }) {
  return (
    <section className="svs" id={id} aria-labelledby="svs-h" style={overlap ? undefined : { marginTop: 0, paddingTop: "clamp(36px,5vw,60px)", scrollMarginTop: 80 }}>
      <div className="wrap">
        <div className="bar rv">
          <div className="head"><span className="eyc">{eyebrow}</span><h2 id="svs-h">{title}</h2></div>
          <div className="svg8">
            {services.map((s) => (
              <Link key={s.slug} href={`${base}#${s.slug}`} className="svc"><ServiceIcon name={s.icon} size={34} strokeWidth={1.5} />{s.title}</Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const Palm = () => (
  <svg className="palm" viewBox="0 0 200 180" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
    <path d="M120 175c-4-40 0-80 14-120M134 55c-18-14-44-14-62 0M134 55c4-22 20-36 44-38M134 55c18-8 38-4 52 10M134 55c-6-20-24-32-46-30M134 55c-20 2-36 16-42 36" />
    <path d="M70 175c-2-26 2-52 10-76M80 99c-12-8-28-8-40 2M80 99c4-14 14-22 28-22M80 99c12-4 24 0 32 10" />
    <path d="M10 170h180M30 162c20-6 40-6 60 0s40 6 60 0" />
  </svg>
);

export function ExploreAbout({ text, image }: { title?: string; text: string; image: { src: string; alt: string } }) {
  return (
    <section className="wrap exab" id="about" aria-label="Explore Kerala and about us" style={{ scrollMarginTop: 90 }}>
      <Link href="/explore-kerala" className="excard rv">
        <Image src={image.src} alt={image.alt} fill sizes="(min-width:900px) 55vw, 100vw" style={{ objectFit: "cover" }} />
        <span className="play" aria-hidden><PlayCircle size={26} /></span>
        <span className="t"><h3>Explore Kerala</h3><p>Backwaters · Hills · Beaches · Culture</p></span>
        <span className="rep" style={{ zIndex: 3, left: "auto", right: 14, top: 14, bottom: "auto" }}>Representative image</span>
      </Link>
      <div className="abtx rv" style={{ "--d": 1 } as React.CSSProperties}>
        <span className="eyl">ABOUT US</span>
        <h2>A Comfortable Stay with Kerala Hospitality</h2>
        <p>{text && text.length < 320 ? text : "SS Residency Holiday Homes offers a peaceful and homely stay with modern amenities, rooted in Kerala's warm hospitality."}</p>
        <Link href="/about" className="btn dark">Know More <Arrow /></Link>
        <Palm />
      </div>
    </section>
  );
}

const pickTour = (p: { title: string; duration: string }) => { sessionStorage.setItem("ssr_service_note", `Package: ${p.title} (${p.duration})`); chooseService("tour-packages"); };

export function PopularPackages({ packages }: { packages: PackageView[] }) {
  const row = useRef<HTMLDivElement>(null);
  const move = (dir: number) => { const el = row.current; if (el) el.scrollBy({ left: dir * (el.clientWidth / 2), behavior: "smooth" }); };
  return (
    <section className="wrap pkgs" id="packages" aria-labelledby="pk-h" style={{ scrollMarginTop: 90 }}>
      <div className="head"><span className="eyc" id="pk-h">POPULAR TOUR PACKAGES</span></div>
      <div className="pkrow">
        <button className="pkarr l" onClick={() => move(-1)} aria-label="Previous packages"><ArrowLeft size={20} /></button>
        <div className="pkscroll" ref={row}>
          {packages.map((p) => (
            p.baked && p.image ? (
              <Link key={p.slug} href="#service-enquiry" onClick={(e) => { e.preventDefault(); pickTour(p); }} className="pk baked" aria-label={`Enquire: ${p.title}, ${p.duration}`}>
                <Image src={p.image} alt={`${p.title} — ${p.duration}`} fill sizes="(min-width:1000px) 25vw, 78vw" style={{ objectFit: "cover" }} />
              </Link>
            ) : (
            <Link key={p.slug} href="#service-enquiry" onClick={(e) => { e.preventDefault(); pickTour(p); }} className="pk" style={{ background: p.tone }}>
              {p.image ? (
                <>
                  <Image src={p.image} alt={p.title} fill sizes="(min-width:1000px) 25vw, 78vw" style={{ objectFit: "cover" }} />
                  <span className="lk" aria-hidden><Image src="/images/logo-96.webp" alt="" width={40} height={40} /><span><b>SS Residency</b><i>HOLIDAY HOMES</i></span></span>
                </>
              ) : (
                <span className="art"><ServiceIcon name={p.icon} /></span>
              )}
              <span className="t"><h3>{p.title}</h3><small><CalendarDays size={14} /> {p.duration}</small></span>
              <span className="go" aria-hidden><ArrowRight size={18} /></span>
            </Link>
            )
          ))}
        </div>
        <button className="pkarr r" onClick={() => move(1)} aria-label="Next packages"><ArrowRight size={20} /></button>
      </div>
      <p className="fine" style={{ marginTop: 6 }}>Tap a package to enquire. Sample itineraries — every package can be customised; charges are shared on enquiry. <Link href="/tour-packages" className="ulink">See full itineraries</Link></p>
    </section>
  );
}

export function AmenityBar() {
  const items = [
    { Icon: BedDouble, t: "Comfortable Rooms" },
    { Icon: Wifi, t: "Wi-Fi" },
    { Icon: ParkingSquare, t: "Parking Space" },
    { Icon: UtensilsCrossed, t: "Dining Area" },
    { Icon: Leaf, t: "Peaceful Ambience" },
  ];
  return (
    <div className="wrap"><div className="ambar rv">{items.map(({ Icon, t }) => <div key={t}><Icon size={28} strokeWidth={1.5} /> {t}</div>)}</div></div>
  );
}

export function PlanCTA({ whatsapp, image }: { whatsapp: string; image: { src: string; alt: string } }) {
  const text = encodeURIComponent("Hello SS Residency, I would like to plan a Kerala trip / stay. Please share the details.");
  return (
    <div className="wrap">
      <section className="ctab rv" aria-label="Plan your Kerala experience">
        <div className="bg"><Image src={image.src} alt="" fill sizes="100vw" style={{ objectFit: "cover" }} /></div>
        <div className="in">
          <div><h2>Plan Your Kerala Experience With Us!</h2><p>Stay, Travel, Celebrate and Explore — All at One Place.</p></div>
          <a className="btn gold" href={`https://wa.me/${whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden style={{ fill: "currentColor", stroke: "none" }}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.4-1-2.6 0-1.3.7-1.9.9-2.1.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z" /></svg>
            Enquire on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

/* ---------- everything-on-one-page sections ---------- */
type SvcCard = { slug: string; title: string; short: string; includes: string[]; icon: string; image: { src: string; alt: string } };

/** All holiday services with photo, summary, what's included and an Enquire button (fills the request form below). */
export function ServiceCards({ services }: { services: SvcCard[] }) {
  return (
    <section className="band" id="services" aria-labelledby="sv-h" style={{ scrollMarginTop: 80 }}>
      <div className="wrap">
        <div className="head2"><span className="eyc">HOLIDAY SERVICES</span><h2 id="sv-h" className="h2c">Everything for Your Kerala Holiday</h2><p className="lede">Tell us what you need — our hosts arrange it and share the charges with you.</p></div>
        <div className="svcards">
          {services.map((s, i) => (
            <article key={s.slug} id={s.slug} className="svcard rv" style={{ "--d": i % 4 } as React.CSSProperties}>
              <div className="ph">
                <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width:1100px) 25vw, (min-width:640px) 50vw, 100vw" style={{ objectFit: "cover" }} />
                <span className="ic"><ServiceIcon name={s.icon} size={22} /></span>
              </div>
              <div className="bd">
                <h3>{s.title}</h3>
                <p>{s.short}</p>
                <ul>{s.includes.slice(0, 3).map((x) => <li key={x}><CheckCircle2 size={15} /> {x}</li>)}</ul>
                <button type="button" className="btn dark" onClick={() => chooseService(s.slug)}>Enquire <Arrow /></button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Tour packages with highlights; "Enquire" pre-fills the request form with the package name. */
export function PackageCards({ packages }: { packages: PackageView[] }) {
  return (
    <section className="band" id="packages" aria-labelledby="pk2-h" style={{ scrollMarginTop: 80, paddingTop: 0 }}>
      <div className="wrap">
        <div className="head2"><span className="eyc">TOUR PACKAGES</span><h2 id="pk2-h" className="h2c">Popular Kerala Tours</h2><p className="lede">Sample itineraries planned from your stay — every package can be customised.</p></div>
        <div className="pkcards">
          {packages.map((p, i) => (
            <article key={p.slug} id={p.slug} className="pkcard rv" style={{ "--d": i % 4 } as React.CSSProperties}>
              <div className="ph" style={{ background: p.tone }}>
                {p.image ? <Image src={p.image} alt={p.title} fill sizes="(min-width:1100px) 25vw, (min-width:640px) 50vw, 100vw" style={{ objectFit: "cover" }} /> : <span className="art"><ServiceIcon name={p.icon} size={64} strokeWidth={1.2} /></span>}
              </div>
              <div className="bd">
                <h3>{p.title}</h3>
                <p className="meta"><span><CalendarDays size={14} /> {p.duration}</span>{p.region && <span><MapPin size={14} /> {p.region}</span>}</p>
                <ul>{p.highlights.slice(0, 4).map((x) => <li key={x}><CheckCircle2 size={15} /> {x}</li>)}</ul>
                <button type="button" className="btn dark" onClick={() => { sessionStorage.setItem("ssr_service_note", `Package: ${p.title} (${p.duration})`); chooseService("tour-packages"); }}>Enquire for this tour <Arrow /></button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
