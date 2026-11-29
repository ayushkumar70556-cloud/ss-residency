"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Arrow from "../ui/Arrow";
import { HERO_SLIDES } from "@/config/images";
import { useLang } from "../i18n/LangProvider";

/** Cinematic hero: crossfading Ken-Burns slides, line-by-line headline, progress bar, parallax (via Motion). */
export default function Hero({ title, subtitle, location }: { title: string; subtitle: string; location: string }) {
  const { lang, t, tl } = useLang();
  const [i, setI] = useState(0);
  const [run, setRun] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const reduce = useRef(false);

  const show = useCallback((n: number) => {
    const next = (n + HERO_SLIDES.length) % HERO_SLIDES.length;
    setI(next);
    setRun(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setRun(!reduce.current)));
    clearTimeout(timer.current);
    if (!reduce.current) timer.current = setTimeout(() => show(next + 1), 6500);
  }, []);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => show(0), 400);
    return () => { clearTimeout(t); clearTimeout(timer.current); };
  }, [show]);

  // Split title into two balanced lines; the last word is set in gold italic.
  const tr = tl("h1");
  const shown = lang !== "en" && tr.length === 3 ? tr.join(" ") : title;
  const words = lang !== "en" && tr.length === 3 ? [tr[0], ...tr[1].split(" "), tr[2]] : title.trim().split(/\s+/);
  const cut = lang !== "en" && tr.length === 3 ? 1 : Math.max(1, Math.floor(words.length / 2));
  const lines = [words.slice(0, cut), words.slice(cut)].filter((l) => l.length);

  return (
    <section className="hero" id="home" aria-label="Welcome">
      <div id="slides">
        {HERO_SLIDES.map((s, n) => (
          <div key={s.src} className={`slide ${n === i ? "on" : ""}`}>
            <Image src={s.src} alt={s.alt} fill sizes="100vw" priority={n === 0} quality={85} />
          </div>
        ))}
      </div>
      <div className="wrap hc">
        <div className="eye fi vis" style={{ animationDelay: ".9s" }}>{t("welcome")}</div>
        <h1 aria-label={shown} key={lang}>
          {lines.map((l, li) => (
            <span key={li} className="ln" aria-hidden>
              <span style={{ animationDelay: `${1 + li * 0.12}s` }}>
                {li === lines.length - 1 && l.length > 0 ? (
                  <>{l.slice(0, -1).join(" ")}{l.length > 1 ? " " : ""}<em>{l[l.length - 1]}</em></>
                ) : l.join(" ")}
              </span>
            </span>
          ))}
        </h1>
        <div className="hsub fi" style={{ animationDelay: "1.4s" }}>
          <b>{subtitle}</b>
          <span><svg viewBox="0 0 24 24"><path d="M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12Z" /><circle cx="12" cy="10" r="2.5" /></svg>{location}</span>
        </div>
        <div className="hb fi" style={{ animationDelay: "1.6s" }}>
          <Link href="#booking" className="btn gold mag">{t("book")} <Arrow /></Link>
          <Link href="/accommodation" className="btn ghost mag">{t("exploreStay")}</Link>
        </div>
      </div>
      <div className="hctl fi" style={{ animationDelay: "1.8s" }}>
        <span>0{i + 1}</span>
        <span className="hbar"><i className={run ? "run" : ""} /></span>
        <span>0{HERO_SLIDES.length}</span>
        <button onClick={() => show(i - 1)} aria-label="Previous slide"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" /></svg></button>
        <button onClick={() => show(i + 1)} aria-label="Next slide"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" /></svg></button>
      </div>
      <span className="rep" style={{ zIndex: 4, left: "auto", right: "max(5vw,18px)", bottom: 96 }}>Representative image</span>
    </section>
  );
}
