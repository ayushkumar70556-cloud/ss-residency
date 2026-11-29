"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "../i18n/LangProvider";
import { DEFAULT_OFFER } from "@/config/site";

type Offer = { enabled: boolean; text: string; cta: string; link: string };

/** Seasonal announcement bar — managed from Admin → Settings. Dismissal lasts for the session. */
export default function OfferBanner({ offer }: { offer: Offer }) {
  const { lang, t } = useLang();
  const [gone, setGone] = useState(false);
  useEffect(() => { try { setGone(sessionStorage.getItem("ssr-offer") === offer.text); } catch {} }, [offer.text]);
  if (!offer.enabled || !offer.text || gone) return null;
  // Default text is translated; custom admin text is shown as written.
  const isDefault = offer.text === DEFAULT_OFFER.text;
  return (
    <div className="offer" role="region" aria-label="Announcement">
      <span>{isDefault && lang !== "en" ? t("offer") : offer.text}</span>
      {offer.link && <Link href={offer.link}>{isDefault && lang !== "en" ? t("offerCta") : offer.cta || "Enquire"}</Link>}
      <button type="button" aria-label="Dismiss announcement" onClick={() => { setGone(true); try { sessionStorage.setItem("ssr-offer", offer.text); } catch {} }}>✕</button>
    </div>
  );
}
