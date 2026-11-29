"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import Arrow from "../ui/Arrow";
import AmenityIcon from "../ui/AmenityIcon";
import { priceLabel } from "@/lib/format";
import type { Accommodation, Amenity } from "@/config/site";
import { useLang } from "../i18n/LangProvider";
import { DICT } from "@/config/i18n";

/** Alternating editorial stay cards + a slide-in details drawer. */
export default function Stays({ rooms, amenities, whatsapp }: { rooms: Accommodation[]; amenities: Amenity[]; whatsapp: string }) {
  const { lang, t } = useLang();
  const desc = (r: Accommodation, long = false) => (lang !== "en" && DICT[lang][`room_${r.slug}`] ? t(`room_${r.slug}`) : long ? r.description : r.shortDescription);
  const al = (a: Amenity) => (lang !== "en" && DICT[lang][`am_${a.key}`] ? t(`am_${a.key}`) : a.label);
  const [open, setOpen] = useState<number | null>(null);
  const [photo, setPhoto] = useState(0);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const last = useRef<HTMLElement | null>(null);

  const amen = (r: Accommodation) => r.amenities.map((k) => amenities.find((a) => a.key === k)).filter(Boolean).slice(0, 4) as Amenity[];
  const pick = (name: string) => window.dispatchEvent(new CustomEvent("ssr:room", { detail: name }));
  const openDr = (i: number) => { last.current = document.activeElement as HTMLElement; setPhoto(0); setOpen(i); };
  const close = () => { setOpen(null); last.current?.focus?.(); };

  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [open]);

  if (!rooms.length) return <p className="fine">Accommodation details are being updated. Please contact us directly.</p>;
  const r = open !== null ? rooms[open] : null;

  return (
    <>
      <div className="stays">
        {rooms.map((room, i) => (
          <article className="stay" key={room.slug}>
            <div className="ph si mask">
              {room.images[0] && <Image src={room.images[0].src} alt={room.images[0].alt} fill sizes="(min-width:900px) 55vw, 95vw" data-zoom="" />}
              <span className="no">No. 0{i + 1}</span>
              <span className="rep">Representative image</span>
            </div>
            <div className="sc rv" style={{ "--d": 1 } as React.CSSProperties}>
              <h3>{room.name}</h3>
              <p>{desc(room)}</p>
              <div className="chips">
                {room.capacity && <span><AmenityIcon name="Users" className="" />{room.capacity}</span>}
                {amen(room).map((a) => <span key={a.key}><AmenityIcon name={a.icon} className="" />{al(a)}</span>)}
              </div>
              <div className="sca">
                <span className="price">{room.price ? priceLabel(room.price) : t("rates")}</span>
                <Link href="/#booking" className="btn dark mag" onClick={() => pick(room.name)}>{t("enqRates")} <Arrow /></Link>
                <button className="ulink" style={{ border: 0, cursor: "pointer" }} onClick={() => openDr(i)}>{t("viewStay")}</button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className={`dr ${r ? "o" : ""}`} aria-hidden={!r}>
        <div className="bg" onClick={close} />
        <aside className="pn" role="dialog" aria-modal="true" aria-label={r ? `${r.name} details` : "Stay details"}>
          {r && (
            <>
              <button className="x" ref={closeBtn} onClick={close} aria-label="Close"><X /></button>
              <div className="ph">
                {r.images[photo] && <Image key={r.images[photo].src} src={r.images[photo].src} alt={r.images[photo].alt} fill sizes="560px" style={{ animation: "fi .6s both" }} />}
                <span className="rep">Representative image</span>
              </div>
              <div className="pnb">
                <div className="eye vis">STAY NO. 0{(open ?? 0) + 1}</div>
                <h2 className="h2" style={{ fontSize: 44 }}>{r.name}</h2>
                {r.images.length > 1 && (
                  <div className="thumbs">
                    {r.images.map((im, j) => (
                      <button key={im.src} className={j === photo ? "on" : ""} onClick={() => setPhoto(j)} aria-label={`Show photo ${j + 1}`}>
                        <Image src={im.src} alt="" width={160} height={120} />
                      </button>
                    ))}
                  </div>
                )}
                <p style={{ color: "var(--mu)" }}>{desc(r, true)}</p>
                <h3 style={{ fontSize: 26, color: "var(--ink)", margin: "26px 0 14px" }}>{t("amenities")}</h3>
                <div className="chips">{amen(r).map((a) => <span key={a.key}><AmenityIcon name={a.icon} className="" />{al(a)}</span>)}</div>
                <div style={{ background: "var(--card)", borderRadius: 12, padding: 20, marginTop: 10 }}>
                  <b style={{ fontFamily: "var(--font-serif)", fontSize: 22, color: "var(--ink)" }}>{r.price ? priceLabel(r.price) : t("rates")}</b>
                  <p style={{ margin: "6px 0 16px", fontSize: 14, color: "var(--mu)" }}>Personal response · No online payment required</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    <Link className="btn dark" href="/#booking" onClick={() => { pick(r.name); close(); }}>{t("checkAv")} <Arrow /></Link>
                    <a className="btn gold" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello SS Residency Holiday Homes, I would like to enquire about the ${r.name}.`)}`}>WhatsApp</a>
                    <Link className="btn line" href={`/accommodation/${r.slug}`}>{t("fullDetails")}</Link>
                  </div>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
