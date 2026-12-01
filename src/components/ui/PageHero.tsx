import Image from "next/image";
import { getSettings } from "@/lib/data";
import type { SlotKey } from "@/config/siteImages";

/** Inner-page hero in the same cinematic language as the home hero. */
export default async function PageHero({ eyebrow, title, image, alt, slot }: { eyebrow: string; title: string; image: string; alt: string; slot?: SlotKey }) {
  if (slot) {
    const pic = (await getSettings()).images[slot];
    if (pic?.src) { image = pic.src; alt = pic.alt; }
  }
  return (
    <section className="hero" style={{ height: "62svh", minHeight: 440 }} aria-label={title}>
      <div id="slides"><div className="slide on"><Image src={image} alt={alt} fill priority sizes="100vw" /></div></div>
      <div className="wrap hc" style={{ justifyContent: "flex-end", paddingBottom: "clamp(48px,7vw,80px)" }}>
        <div className="eye fi vis" style={{ animationDelay: ".2s" }}>{eyebrow.toUpperCase()}</div>
        <h1 style={{ fontSize: "clamp(44px,7vw,86px)" }} aria-label={title}>
          <span className="ln" aria-hidden><span style={{ animationDelay: ".3s" }}>{title}</span></span>
        </h1>
      </div>
      <span className="rep" style={{ zIndex: 4, left: "auto", right: "max(5vw,18px)", bottom: 18 }}>Representative image</span>
    </section>
  );
}
