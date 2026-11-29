"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide motion layer:
 *  - scroll reveals for .rv / .mask / .eye (incl. nodes added later)
 *  - top scroll-progress bar
 *  - parallax for [data-par] images
 *  - gold cursor follower + magnetic .mag buttons (fine pointers only)
 * Everything is disabled under prefers-reduced-motion.
 */
export default function Motion() {
  const pathname = usePathname();
  const prog = useRef<HTMLDivElement>(null);
  const cur = useRef<HTMLDivElement>(null);

  // Reveals
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sel = ".rv:not(.vis),.mask:not(.vis),.eye:not(.vis),.h2:not(.vis)";
    if (reduce || !("IntersectionObserver" in window)) {
      document.querySelectorAll(sel).forEach((el) => el.classList.add("vis"));
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("vis"); io.unobserve(en.target); } }),
      { rootMargin: "0px 0px -70px" }
    );
    // Sections marked .tone shift to deep green while centred in the viewport
    const tone = new IntersectionObserver((es) => es.forEach((en) => en.target.classList.toggle("in", en.isIntersecting)), { rootMargin: "-38% 0px -38% 0px" });
    const scan = () => {
      document.querySelectorAll(sel).forEach((el) => io.observe(el));
      document.querySelectorAll(".tone").forEach((el) => tone.observe(el));
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); tone.disconnect(); mo.disconnect(); };
  }, [pathname]);

  // Progress + parallax
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ticking = false;
    const run = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (prog.current) prog.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      if (reduce) return;
      const slides = document.getElementById("slides");
      if (slides && y < window.innerHeight) slides.style.transform = `translateY(${y * 0.25}px)`;
      document.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => {
        const r = el.parentElement!.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          el.style.transform = `translateY(${(r.top + r.height / 2 - window.innerHeight / 2) * -Number(el.dataset.par)}px)`;
        }
      });
      // Scroll-linked zoom: images ease from 1.16x to 1x as they travel through the viewport
      document.querySelectorAll<HTMLElement>("[data-zoom]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const q = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
          el.style.setProperty("--z", (1.16 - q * 0.16).toFixed(4));
        }
      });
    };
    const on = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
    run();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [pathname]);

  // Cursor + magnetic buttons
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce || !cur.current) return;
    const c = cur.current;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    let mag: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY; c.style.opacity = "1";
      const t = e.target as Element;
      c.classList.toggle("big", !!t.closest?.("[data-cur],.si,.gi,.cmp"));
      const m = t.closest?.(".mag") as HTMLElement | null;
      if (mag && mag !== m) mag.style.transform = "";
      mag = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      }
    };
    const leave = () => { c.style.opacity = "0"; };
    const loop = () => { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; c.style.transform = `translate(${cx}px,${cy}px)`; raf = requestAnimationFrame(loop); };
    loop();
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); };
  }, []);

  return (
    <>
      <div id="prog" ref={prog} aria-hidden />
      <div id="cur" ref={cur} aria-hidden><span>View</span></div>
    </>
  );
}
