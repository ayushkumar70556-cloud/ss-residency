"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Registers the service worker (production only) and offers a gentle "install app" toast. */
export default function Pwa() {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const on = (e: Event) => {
      e.preventDefault();
      let dismissed = false;
      try { dismissed = localStorage.getItem("ssr-pwa") === "no"; } catch {}
      if (dismissed) return;
      setEvt(e as BIPEvent);
      setTimeout(() => setShow(true), 25000); // don't interrupt the first impression
    };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);

  if (!evt || !show) return null;
  const close = () => { setShow(false); try { localStorage.setItem("ssr-pwa", "no"); } catch {} };
  return (
    <div className="pwa" role="dialog" aria-label="Install app">
      <Image src="/images/logo-96.webp" alt="" width={44} height={44} />
      <div style={{ flex: 1 }}><b>Add SS Residency to your phone</b><small>Quick access to enquiries & contact, even offline.</small></div>
      <button className="btn gold" onClick={async () => { await evt.prompt(); await evt.userChoice; setShow(false); setEvt(null); }}>Install</button>
      <button className="x" onClick={close} aria-label="Dismiss">✕</button>
    </div>
  );
}
