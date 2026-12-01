"use client";
/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BedDouble, Binoculars, CalendarDays, ChevronRight, LayoutGrid, Mic, Mountain, Plane, Plus, Sailboat, Search, Leaf, MapPin, TreePalm } from "lucide-react";
import { chooseService } from "../services/ServiceEnquiry";
import { ServiceIcon } from "../services/ServiceIcon";
import type { PackageView } from "@/lib/content";

type Svc = { slug: string; title: string; short: string; icon: string };
type Room = { name: string; slug: string };
type Img = { src: string; alt: string };

const SVC_ART: Record<string, string> = {
  "tour-packages": "/images/ui/svc-tour-packages.webp",
  "ticket-booking": "/images/ui/svc-ticket-booking.webp",
  "visa-services": "/images/ui/svc-visa-services.webp",
  "airport-transfer": "/images/ui/svc-airport-transfer.webp",
  "mini-function": "/images/ui/svc-mini-function.webp",
  "wedding-stay": "/images/ui/svc-wedding-stay.webp",
  boating: "/images/ui/svc-boating.webp",
};

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o?: { offset?: number }) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -80 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}
const rupee = (n: number) => "₹" + n.toLocaleString("en-IN");

/* ---------------- top: tiles, search, chips ---------------- */
export function AppTop({ services, packages, rooms }: { services: Svc[]; packages: PackageView[]; rooms: Room[] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [chip, setChip] = useState("all");
  const [tile, setTile] = useState(0);
  const [canMic, setCanMic] = useState(false);
  useEffect(() => { setCanMic(typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)); }, []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const hit = (t: string) => t.toLowerCase().includes(s) || s.split(/\s+/).every((w) => t.toLowerCase().includes(w));
    return [
      ...packages.filter((p) => hit(`${p.title} ${p.region} ${p.highlights.join(" ")} package tour`)).map((p) => ({ kind: "Tour package", title: p.title, sub: p.duration, go: () => { sessionStorage.setItem("ssr_service_note", `Package: ${p.title} (${p.duration})`); chooseService("tour-packages"); } })),
      ...services.filter((x) => hit(`${x.title} ${x.short} service`)).map((x) => ({ kind: "Service", title: x.title, sub: x.short, go: () => scrollToId(x.slug) })),
      ...rooms.filter((r) => hit(`${r.name} room stay accommodation`)).map((r) => ({ kind: "Stay", title: r.name, sub: "Rooms & booking", go: () => scrollToId("stays") })),
    ].slice(0, 7);
  }, [q, services, packages, rooms]);

  const listen = () => {
    const W = window as unknown as { webkitSpeechRecognition?: new () => SpeechRec; SpeechRecognition?: new () => SpeechRec };
    const R = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!R) return;
    const rec = new R();
    rec.lang = "en-IN"; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => { setQ(e.results[0][0].transcript); setOpen(true); };
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  };

  const chips = [
    { k: "all", label: "All", Icon: LayoutGrid, go: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { k: "stay", label: "Stay", Icon: BedDouble, go: () => scrollToId("stays") },
    { k: "tours", label: "Tours", Icon: Mountain, go: () => scrollToId("packages") },
    { k: "boating", label: "Boating", Icon: Sailboat, go: () => scrollToId("boating") },
    { k: "airport", label: "Airport Pick & Drop", Icon: Plane, go: () => scrollToId("airport-transfer") },
    { k: "sight", label: "Sightseeing", Icon: Binoculars, go: () => scrollToId("sightseeing") },
  ];

  return (
    <section className="apptop" aria-label="Find a stay, tour or service">
      <div className="wrap">
        <div className="tiles">
          {[
            { k: "stays", img: "/images/ui/card-stay.webp", label: "Holiday Stay" },
            { k: "packages", img: "/images/ui/card-tours.webp", label: "Tour Packages (popular)" },
            { k: "boating", img: "/images/ui/card-boating.webp", label: "Boating" },
          ].map((t, i) => (
            <button key={t.k} type="button" className={`ptile ${tile === i ? "on" : ""}`} onClick={() => { setTile(i); scrollToId(t.k); }} aria-label={t.label}>
              <img src={t.img} alt={t.label} />
            </button>
          ))}
        </div>

        <div className="srch" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setTimeout(() => setOpen(false), 150)}>
          <Search size={22} aria-hidden />
          <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { results[0].go(); setOpen(false); } }} placeholder="Try ‘Munnar package’ or ‘Backwater boating’" aria-label="Search stays, tours and services" />
          {canMic && <button type="button" className={`mic ${listening ? "on" : ""}`} onClick={listen} aria-label="Search by voice"><Mic size={22} /></button>}
          {open && q.trim().length >= 2 && (
            <ul className="srr" role="listbox">
              {results.length ? results.map((r, i) => (
                <li key={i}><button type="button" onClick={() => { r.go(); setOpen(false); }}><span className="k">{r.kind}</span><b>{r.title}</b><small>{r.sub}</small></button></li>
              )) : <li className="none">No match — <button type="button" onClick={() => { sessionStorage.setItem("ssr_service_note", q); chooseService(services[0]?.slug || ""); setOpen(false); }}>ask us about “{q}”</button></li>}
            </ul>
          )}
        </div>

        <div className="chips2" role="tablist" aria-label="Quick categories">
          {chips.map(({ k, label, Icon, go }) => (
            <button key={k} type="button" role="tab" aria-selected={chip === k} className={chip === k ? "on" : ""} onClick={() => { setChip(k); go(); }}><Icon size={k === "all" ? 22 : 26} strokeWidth={1.5} /> <span>{label}</span></button>
          ))}
        </div>
      </div>
    </section>
  );
}
type SpeechRec = { lang: string; interimResults: boolean; maxAlternatives: number; start: () => void; onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; onend: () => void };

/* ---------------- banners (first one plays the homepage video) ---------------- */
export function AppBanners({ video, poster, second, whatsapp }: { video?: string; poster: Img; second: Img; whatsapp: string }) {
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (video && !reduce && !save) setPlay(true);
  }, [video]);
  const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent("Hello SS Residency, I'd like to plan a weekend Kerala escape. Please share options.")}`;
  return (
    <section className="wrap banners" aria-label="Featured">
      <div className="bn1">
        <div className="media">
          <Image src={poster.src} alt={poster.alt} fill priority sizes="(min-width:1000px) 60vw, 100vw" style={{ objectFit: "cover" }} className={ready ? "hide" : ""} />
          {play && <video ref={ref} src={video} autoPlay muted loop playsInline preload="auto" poster={poster.src} onCanPlay={() => setReady(true)} onError={() => setPlay(false)} className={ready ? "on" : ""} aria-hidden />}
          <span className="lk" aria-hidden />
        </div>
        <div className="tx">
          <p className="s1">NOW SERVING <Leaf size={22} className="lf" /></p>
          <h1>Kerala Holiday Experiences</h1>
          <p className="s2">Stay <i>•</i> Explore <i>•</i> Unwind</p>
          <button type="button" className="obtn" onClick={() => scrollToId("packages")}>Explore Packages <ArrowRight size={20} /></button>
        </div>
        <span className="rep">{ready ? "Representative video" : "Representative image"}</span>
      </div>
      <a className="bn2" href={wa} target="_blank" rel="noopener noreferrer">
        <Image src={second.src} alt={second.alt} fill sizes="(min-width:1000px) 40vw, 100vw" style={{ objectFit: "cover" }} />
        <span className="tx"><b>Weekend Kerala Escape</b><small>Stay in nature&apos;s lap,<br />explore iconic destinations.</small><em /></span>
        <span className="badge"><TreePalm size={24} strokeWidth={1.8} />Plan Your Trip Today<ArrowRight size={18} /></span>
      </a>
    </section>
  );
}

/* ---------------- holiday services grid ---------------- */
export function AppServices({ services }: { services: Svc[] }) {
  return (
    <section className="wrap appsec" aria-labelledby="hs-h">
      <div className="card">
        <div className="hd"><h2 id="hs-h"><Leaf className="lf" /> Holiday Services</h2><button type="button" onClick={() => scrollToId("services")}>View All <ChevronRight size={18} /></button></div>
        <div className="sgrid">
          {services.map((s) => (
            <button key={s.slug} type="button" className="sitem" onClick={() => scrollToId(s.slug)}>
              <span className="art">{SVC_ART[s.slug] ? <img src={SVC_ART[s.slug]} alt="" /> : <ServiceIcon name={s.icon} size={34} strokeWidth={1.6} />}</span>
              <span className="nm">{s.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- popular packages (horizontal cards) ---------------- */
export function AppPackages({ packages }: { packages: PackageView[] }) {
  const pick = (p: PackageView) => { sessionStorage.setItem("ssr_service_note", `Package: ${p.title} (${p.duration})`); chooseService("tour-packages"); };
  return (
    <section className="wrap appsec" id="packages" aria-labelledby="pp-h" style={{ scrollMarginTop: 90 }}>
      <div className="hd plain"><h2 id="pp-h"><MapPin className="pin" /> Popular Tour Packages</h2><Link href="/tour-packages">Explore All <ChevronRight size={18} /></Link></div>
      <div className="prow">
        {packages.map((p) => (
          <article key={p.slug} className="pcard">
            <button type="button" className="ph" onClick={() => pick(p)} aria-label={`Enquire about ${p.title}`} style={{ background: p.tone }}>
              {p.image ? <Image src={p.image} alt={p.title} fill sizes="(min-width:1000px) 25vw, 70vw" style={{ objectFit: "cover", objectPosition: p.baked ? "center 38%" : "center" }} className={p.baked ? "zoomed" : ""} /> : <span className="art"><ServiceIcon name={p.icon} size={56} strokeWidth={1.2} /></span>}
              <span className="add" aria-hidden><Plus size={20} /></span>
            </button>
            <div className="bd">
              <h3>{p.title}</h3>
              <p className="du"><CalendarDays size={14} /> {p.duration}</p>
              <p className="pr">{p.price ? <>From <b>{rupee(p.price)}</b> <small>{p.priceNote}</small></> : <span className="ask">Price on request</span>}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
