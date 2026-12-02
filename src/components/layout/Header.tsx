"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BedDouble, ChevronDown, MapPin, Phone } from "lucide-react";
import Logo from "../ui/Logo";
import ThemeToggle from "./ThemeToggle";
import { LangSelect, useLang } from "../i18n/LangProvider";
import { useAccount } from "../account/AccountProvider";
import { NAV_LINKS } from "@/config/site";
import { ServiceIcon } from "../services/ServiceIcon";

const NAV_KEY: Record<string, string> = { "/": "home", "/gallery": "gallery", "/contact": "contact" };

export default function Header({ phone, email, services }: { phone: string; email: string; services: { slug: string; title: string; short: string; icon: string }[] }) {
  const pathname = usePathname();
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const { user, isAdmin } = useAccount();
  const loginHref = isAdmin ? "/admin" : user ? "/account" : `/login?next=${encodeURIComponent(pathname || "/")}`;
  const loginLabel = isAdmin ? "Dashboard" : user ? user.name.split(" ")[0] : t("login");
  const label = (l: { href: string; label: string }) => (NAV_KEY[l.href] ? t(NAV_KEY[l.href]) : "") || l.label;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); setDd(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setDd(false); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : !href.startsWith("/#") && pathname.startsWith(href));
  const tel = phone.replace(/\s/g, "");

  return (
    <>
      <header id="hd" className={`v2 ${scrolled ? "s" : ""} ${open ? "open" : ""}`}>
        <nav className="wrap" aria-label="Main">
          <Logo />
          <ul className="links">
            {NAV_LINKS.map((l) =>
              l.href === "/#services" ? (
                <li key={l.href} className="dd" onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
                  <Link href={l.href} className={isActive(l.href) ? "act" : ""} aria-haspopup="true" aria-expanded={dd} onFocus={() => setDd(true)}>
                    {l.label} <ChevronDown size={14} />
                  </Link>
                  <div className={`ddp ${dd ? "o" : ""}`} role="menu">
                    {services.map((s) => (
                      <Link key={s.slug} href={`/#${s.slug}`} role="menuitem" onClick={() => setDd(false)} onBlur={(e) => !e.currentTarget.parentElement?.contains(e.relatedTarget as Node) && setDd(false)}>
                        <ServiceIcon name={s.icon} size={18} /> <span><b>{s.title}</b><small>{s.short}</small></span>
                      </Link>
                    ))}
                    <Link href="/services" className="all" onClick={() => setDd(false)}>Full service details →</Link>
                  </div>
                </li>
              ) : (
                <li key={l.href}>
                  <Link href={l.href} className={isActive(l.href) ? "act" : ""} aria-current={isActive(l.href) ? "page" : undefined}>{label(l)}</Link>
                </li>
              )
            )}
          </ul>
          <div className="navr">
            <a href="/#contact" className="hloc" aria-label="Location: Thiruvalla, Kerala"><MapPin size={18} /> <span>Thiruvalla, Kerala</span></a>
            <div className="hctrl"><LangSelect /><ThemeToggle /></div>
            <a href={`tel:${tel}`} className="hph" aria-label={`Call ${phone}`}><Phone size={15} /> <span>{phone}</span></a>
            <Link href={loginHref} className="lgn" aria-label={loginLabel}>
              <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
              <span>{loginLabel}</span>
            </Link>
            <Link href="/#booking" className="btn gold navbk"><BedDouble size={15} /> Book a Stay</Link>
            <button className="burger" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mm">
              <i /><i /><i />
            </button>
          </div>
        </nav>
      </header>
      <div className={`mm ${open ? "o" : ""}`} id="mm" aria-hidden={!open}>
        <Image className="wm" src="/images/logo-512.webp" alt="" width={340} height={340} />
        {NAV_LINKS.map((l, i) => (
          <Link key={l.href} href={l.href} className="l" style={{ transitionDelay: `${0.3 + i * 0.06}s` }} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <span>0{i + 1}</span>{label(l)}
          </Link>
        ))}
        <div className="hctrl"><LangSelect /><ThemeToggle /></div>
        <div style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href={loginHref} className="btn ghost" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{isAdmin ? "Owner Dashboard" : user ? "My Bookings" : `${t("login")} →`}</Link>
          {!user && !isAdmin && <Link href="/login?mode=signup" className="btn gold" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>Sign up</Link>}
        </div>
        <div className="mmc"><a href={`tel:${tel}`}>{phone}</a> · {email}<br />Kadapra, Thiruvalla, Kerala</div>
      </div>
    </>
  );
}
