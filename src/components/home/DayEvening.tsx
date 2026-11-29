"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangProvider";

/**
 * Drag-to-compare afternoon vs evening. Until the owner supplies a real evening photo,
 * the evening side is a clearly-labelled colour-graded version of the same representative image.
 * Pass `evening` once a real photo exists and the simulation is switched off automatically.
 */
export default function DayEvening({ day = "/images/hero-1.webp", evening }: { day?: string; evening?: string }) {
  const { t } = useLang();
  const [x, setX] = useState(50);
  const box = useRef<HTMLDivElement>(null);

  // A gentle "hint" sweep the first time it scrolls into view
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval>;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      let v = 50, dir = -1;
      timer = setInterval(() => {
        v += dir * 1.2;
        if (v < 28) dir = 1;
        if (v >= 50 && dir === 1) { v = 50; clearInterval(timer); }
        setX(v);
      }, 16);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(timer); };
  }, []);

  return (
    <div className="cmp rv" ref={box} style={{ "--x": `${x}%` } as React.CSSProperties}>
      <Image src={day} alt="Representative image: the home in the afternoon" fill sizes="(min-width:1240px) 1240px, 100vw" />
      <div className={evening ? "" : "ev"} style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${x}%)` }}>
        <Image src={evening || day} alt="" fill sizes="(min-width:1240px) 1240px, 100vw" />
      </div>
      <span className="tl" style={{ left: 16 }}>{t("day")}</span>
      <span className="tl" style={{ right: 16 }}>{t("evening")}</span>
      <div className="hd"><b>‹ ›</b></div>
      <input type="range" min={0} max={100} value={Math.round(x)} onChange={(e) => setX(Number(e.target.value))} aria-label="Compare afternoon and evening view" />
      <span className="rep" style={{ left: "auto", right: 12 }}>{evening ? "Representative image" : "Representative image · evening look simulated"}</span>
    </div>
  );
}
