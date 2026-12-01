"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Home, Mountain, Sailboat, LayoutGrid, UserRound } from "lucide-react";
import { useAccount } from "../account/AccountProvider";

const waHref = (n: string) => `https://wa.me/${n}?text=${encodeURIComponent("Hello SS Residency Holiday Homes, I would like to enquire about a stay.")}`;

export default function FloatingActions({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const { user, isAdmin } = useAccount();
  const path = usePathname();
  const [hash, setHash] = useState("");
  useEffect(() => { const h = () => setHash(window.location.hash); h(); window.addEventListener("hashchange", h); return () => window.removeEventListener("hashchange", h); }, []);
  const [showTop, setShowTop] = useState(false);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      setShowTop(y > 700);
      if (ring.current) ring.current.style.strokeDashoffset = String(138.2 * (1 - (max > 0 ? y / max : 0)));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const toTop = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (n: number) => void } }).__lenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <a className="wa" href={waHref(whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="Enquire on WhatsApp">
        <svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.2A8.5 8.5 0 1 1 21 11.5Z" /><path d="M9 9.5c0 2.5 2 4.6 4.5 5l1-1.2 1.8.8-.3 1.4c-3.6.2-6.9-3-6.8-6.6L10.6 8.6l.8 1.8Z" /></svg>
      </a>
      <button className={`top ${showTop ? "v" : ""}`} onClick={toTop} aria-label="Back to top">
        <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="rgba(18,56,43,.12)" strokeWidth="2" /><circle ref={ring} cx="24" cy="24" r="22" fill="none" stroke="#C5A46D" strokeWidth="2" strokeDasharray="138.2" strokeDashoffset="138.2" /></svg>
        <b>↑</b>
      </button>
      <nav className="tabbar" aria-label="App navigation">
        {[
          { href: "/", label: "Home", Icon: Home, on: path === "/" && !["#packages", "#boating", "#services"].includes(hash) },
          { href: "/#packages", label: "Tours", Icon: Mountain, on: hash === "#packages" },
          { href: "/#boating", label: "Boating", Icon: Sailboat, on: hash === "#boating" },
          { href: "/#services", label: "Services", Icon: LayoutGrid, on: hash === "#services" || path.startsWith("/services") },
          { href: isAdmin ? "/admin" : user ? "/account" : "/login", label: isAdmin ? "Admin" : user ? "Profile" : "Login", Icon: UserRound, on: path.startsWith("/account") || path.startsWith("/login") },
        ].map(({ href, label, Icon, on }) => (
          <Link key={label} href={href} className={on ? "on" : ""} onClick={() => href.includes("#") && setHash(href.slice(1))}><Icon size={22} strokeWidth={1.7} /><span>{label}</span></Link>
        ))}
      </nav>
    </>
  );
}
