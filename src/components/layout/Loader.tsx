"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

/** Split-curtain loading screen with the SS logo — once per session, skipped for reduced motion. */
export default function Loader() {
  const [state, setState] = useState<"hidden" | "show" | "out">("hidden");
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("ssr_loaded") === "1"; } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.add("booted");
      return;
    }
    setState("show");
    const t1 = setTimeout(() => {
      setState("out");
      try { sessionStorage.setItem("ssr_loaded", "1"); } catch {}
    }, 1900);
    const t2 = setTimeout(() => setState("hidden"), 3100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (state === "hidden") return null;
  return (
    <div className={`ld ${state === "out" ? "out" : ""}`} aria-hidden="true">
      <i className="p1" /><i className="p2" />
      <div className="ldc">
        <div className="lr">
          <svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="70" /></svg>
          <Image src="/images/logo-192.webp" alt="" width={120} height={120} priority />
        </div>
        <p>SS RESIDENCY</p>
      </div>
    </div>
  );
}
