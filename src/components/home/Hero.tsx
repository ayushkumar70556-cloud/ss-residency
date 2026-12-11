"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BedDouble, CalendarDays, Compass, Home, Users } from "lucide-react";
import Arrow from "../ui/Arrow";
import { HERO_SLIDES as DEFAULT_SLIDES } from "@/config/images";

/** Hero (client mockup): crossfading slides, "Welcome to SS Residency Holiday Homes", 4 pillars, two CTAs. */
export default function Hero({ video: desktopVideo, videoMobile, slides }: { title?: string; subtitle?: string; location?: string; video?: string; videoMobile?: string; slides?: { src: string; alt: string }[] }) {
  const [video, setVideo] = useState(desktopVideo);
  const HERO_SLIDES = slides && slides.length ? slides : DEFAULT_SLIDES;
  const [i, setI] = useState(0);
  const [playVideo, setPlayVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const cineRef = useRef<HTMLDivElement>(null);
  const reduce = useRef(false);
  const show = useCallback((n: number) => {
    const next = (n + HERO_SLIDES.length) % HERO_SLIDES.length;
    setI(next);
    clearTimeout(timer.current);
    if (!reduce.current) timer.current = setTimeout(() => show(next + 1), 6500);
  }, [HERO_SLIDES.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slow = conn?.saveData || /(^|-)2g$|^3g$/.test(conn?.effectiveType || "");
    // Phones get the lighter cut when one is set; slow connections and reduced-motion keep the photo slides.
    const src = window.matchMedia("(max-width: 640px)").matches && videoMobile ? videoMobile : desktopVideo;
    setVideo(src);
    if (src && !reduce.current && !slow) setPlayVideo(true);
    const t = setTimeout(() => show(0), 400);
    return () => { clearTimeout(t); clearTimeout(timer.current); };
  }, [show, desktopVideo, videoMobile]);

  // gentle camera move with scroll (parallax push-in), skipped for reduced motion
  useEffect(() => {
    if (!videoReady || reduce.current) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = cineRef.current;
        if (!el) return;
        const y = Math.min(window.scrollY, window.innerHeight);
        el.style.setProperty("--py", `${y * 0.25}px`);
        el.style.setProperty("--ps", `${1 + y / window.innerHeight / 8}`);
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [videoReady]);

  return (
    <section className="hero2" id="home" aria-label="Welcome">
      <div id="slides">
        {HERO_SLIDES.map((s, n) => (
          <div key={s.src} className={`slide ${n === i ? "on" : ""}`}>
            <Image src={s.src} alt={s.alt} fill sizes="100vw" priority={n === 0} quality={85} />
          </div>
        ))}
      </div>
      {playVideo && video && (
        <div className={`cine ${videoReady ? "on" : ""}`} ref={cineRef} aria-hidden>
          <div className="cam">
            <video className="hv" src={video} autoPlay muted loop playsInline preload="auto" poster={HERO_SLIDES[0].src} onCanPlay={() => setVideoReady(true)} onError={() => setPlayVideo(false)} />
          </div>
          <div className="leak" />
          <div className="vig" />
          <div className="grain" />
          <div className="bars"><i /><i /></div>
        </div>
      )}
      <div className="wrap hc2">
        <div className="eyb fi" style={{ animationDelay: ".7s" }}>WELCOME TO</div>
        <h1 className="fi" style={{ animationDelay: ".85s" }}>SS Residency<em>Holiday Homes</em></h1>
        <div className="rule fi" style={{ animationDelay: "1s" }} />
        <p className="tag fi" style={{ animationDelay: "1.1s" }}>A peaceful, homely stay in the heart of Kerala</p>
        <div className="chips fi" style={{ animationDelay: "1.25s" }}>
          <span><BedDouble size={20} /> Comfortable Rooms</span>
          <span><Home size={19} /> Holiday Homes</span>
          <span><Users size={19} /> Family Stays</span>
          <span><Compass size={19} /> Explore Kerala</span>
        </div>
        <div className="hb fi" style={{ animationDelay: "1.4s" }}>
          <Link href="/#booking" className="btn gold mag"><CalendarDays size={18} /> Book Your Stay <Arrow /></Link>
          <Link href="/#stays" className="btn ghost mag"><BedDouble size={18} /> View Rooms</Link>
        </div>
      </div>
      {!videoReady && <div className="dots" role="tablist" aria-label="Choose slide">
        {HERO_SLIDES.map((s, n) => <button key={s.src} className={n === i ? "on" : ""} onClick={() => show(n)} aria-label={`Slide ${n + 1}`} aria-selected={n === i} role="tab" />)}
      </div>}
      <span className="rep" style={{ zIndex: 4, left: "auto", right: "max(5vw,18px)", bottom: 104 }}>{videoReady ? "Representative video" : "Representative image"}</span>
    </section>
  );
}
