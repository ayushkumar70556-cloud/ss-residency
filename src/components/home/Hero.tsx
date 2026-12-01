"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BedDouble, CalendarHeart, Compass, Plane, PlayCircle } from "lucide-react";
import Arrow from "../ui/Arrow";
import { HERO_SLIDES } from "@/config/images";

/** Hero (client mockup): crossfading slides, "Welcome to SS Residency Holiday Homes", 4 pillars, two CTAs. */
export default function Hero({ video }: { title?: string; subtitle?: string; location?: string; video?: string }) {
  const [i, setI] = useState(0);
  const [playVideo, setPlayVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const reduce = useRef(false);
  const show = useCallback((n: number) => {
    const next = (n + HERO_SLIDES.length) % HERO_SLIDES.length;
    setI(next);
    clearTimeout(timer.current);
    if (!reduce.current) timer.current = setTimeout(() => show(next + 1), 6500);
  }, []);
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (video && !reduce.current && !saveData) setPlayVideo(true);
    const t = setTimeout(() => show(0), 400);
    return () => { clearTimeout(t); clearTimeout(timer.current); };
  }, [show, video]);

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
        <video className={`hv ${videoReady ? "on" : ""}`} src={video} autoPlay muted loop playsInline preload="auto" poster={HERO_SLIDES[0].src} onCanPlay={() => setVideoReady(true)} onError={() => setPlayVideo(false)} aria-hidden />
      )}
      <div className="wrap hc2">
        <div className="eyb fi" style={{ animationDelay: ".7s" }}>WELCOME TO</div>
        <h1 className="fi" style={{ animationDelay: ".85s" }}>SS Residency<em>Holiday Homes</em></h1>
        <div className="rule fi" style={{ animationDelay: "1s" }} />
        <p className="tag fi" style={{ animationDelay: "1.1s" }}>Your Gateway to Kerala&apos;s Serenity</p>
        <div className="chips fi" style={{ animationDelay: "1.25s" }}>
          <span><BedDouble size={20} /> Stay</span>
          <span><Plane size={19} /> Travel</span>
          <span><CalendarHeart size={19} /> Celebrate</span>
          <span><Compass size={19} /> Explore</span>
        </div>
        <div className="hb fi" style={{ animationDelay: "1.4s" }}>
          <Link href="/services" className="btn gold mag">Explore Services <Arrow /></Link>
          <Link href="/about" className="btn ghost mag"><PlayCircle size={18} /> Our Story</Link>
        </div>
      </div>
      {!videoReady && <div className="dots" role="tablist" aria-label="Choose slide">
        {HERO_SLIDES.map((s, n) => <button key={s.src} className={n === i ? "on" : ""} onClick={() => show(n)} aria-label={`Slide ${n + 1}`} aria-selected={n === i} role="tab" />)}
      </div>}
      <span className="rep" style={{ zIndex: 4, left: "auto", right: "max(5vw,18px)", bottom: 104 }}>{videoReady ? "Representative video" : "Representative image"}</span>
    </section>
  );
}
