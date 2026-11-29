"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { GalleryItem } from "@/config/site";
import { useLang } from "../i18n/LangProvider";

const FILTERS = [["all", "All"], ["exterior", "Exterior"], ["bedrooms", "Bedrooms"], ["interiors", "Interiors"], ["surroundings", "Surroundings"]] as const;
// Bento rhythm for the "All" view: w = wide, t = tall
const SHAPE = ["w t", "", "", "", "w", "", "t", "", "w", ""];

/** Bento gallery with filters + full-screen swipeable lightbox (scroll-snap), zoom and keyboard nav. */
export default function Gallery({ items, limit, filters = true }: { items: GalleryItem[]; limit?: number; filters?: boolean }) {
  const { t } = useLang();
  const [f, setF] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const list = useMemo(() => {
    const l = f === "all" ? items : items.filter((i) => i.category === f);
    return limit ? l.slice(0, limit) : l;
  }, [items, f, limit]);

  const go = useCallback((n: number) => {
    const t = track.current;
    if (!t) return;
    const next = (n + list.length) % list.length;
    t.scrollTo({ left: t.clientWidth * next, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [list.length]);

  const openAt = (i: number) => {
    setIdx(i); setZoom(false); setOpen(true);
    requestAnimationFrame(() => { if (track.current) track.current.scrollLeft = track.current.clientWidth * i; closeBtn.current?.focus(); });
  };
  const close = () => { setOpen(false); setZoom(false); };

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(idx + 1); if (e.key === "ArrowLeft") go(idx - 1); };
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [open, idx, go]);

  return (
    <>
      {filters && (
        <div className="flt" role="tablist" aria-label="Filter gallery" style={{ marginBottom: 28 }}>
          {FILTERS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={f === k} className={f === k ? "on" : ""} onClick={() => setF(k)}>{t(`f_${k}`) || label}</button>
          ))}
        </div>
      )}
      <div className="gal">
        {list.map((g, i) => (
          <button key={f + g.src + i} className={`gi ${f === "all" ? SHAPE[i % SHAPE.length] : ""}`} data-t={g.alt.replace(/^Representative image:\s*/i, "")} data-cur style={{ animationDelay: `${i * 0.05}s` }} onClick={() => openAt(i)} aria-label={`Open image: ${g.alt}`}>
            <Image src={g.src} alt={g.alt} fill sizes="(min-width:800px) 50vw, 50vw" />
          </button>
        ))}
      </div>

      <div className={`lb ${open ? "o" : ""}`} role="dialog" aria-modal="true" aria-label="Image viewer" aria-hidden={!open}>
        <div className="lbt">
          <button onClick={() => setZoom((z) => !z)} aria-label={zoom ? "Zoom out" : "Zoom in"}><ZoomIn /></button>
          <button ref={closeBtn} onClick={close} aria-label="Close"><X /></button>
        </div>
        <div className="track" ref={track} onScroll={(e) => { const n = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); if (n !== idx) { setIdx(n); setZoom(false); } }} onDoubleClick={() => setZoom((z) => !z)}>
          {open && list.map((g, i) => (
            <figure key={g.src + i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.src} alt={g.alt} loading={Math.abs(i - idx) < 2 ? "eager" : "lazy"} style={{ transform: zoom && i === idx ? "scale(1.8)" : "" }} />
              <figcaption>{i + 1} / {list.length} · {g.alt}</figcaption>
            </figure>
          ))}
        </div>
        <button className="pv" onClick={() => go(idx - 1)} aria-label="Previous image"><ChevronLeft /></button>
        <button className="nx" onClick={() => go(idx + 1)} aria-label="Next image"><ChevronRight /></button>
      </div>
    </>
  );
}
