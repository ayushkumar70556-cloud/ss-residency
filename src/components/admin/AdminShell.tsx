"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  Bell, BedDouble, CalendarCheck, ChevronDown, FileText, Globe, Home, Images, LogOut, Mail, Menu, Search, Settings, Sparkles, Users, X,
} from "lucide-react";

type NavItem = { href: string; label: string; Icon: typeof Home; match: (p: string, q: URLSearchParams) => boolean };
const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", Icon: Home, match: (p) => p === "/admin" },
  { href: "/admin/enquiries?type=bookings", label: "Bookings", Icon: CalendarCheck, match: (p, q) => p.startsWith("/admin/enquiries") && q.get("type") !== "messages" },
  { href: "/admin/accommodations", label: "Rooms", Icon: BedDouble, match: (p) => p.startsWith("/admin/accommodations") },
  { href: "/admin/enquiries?type=messages", label: "Enquiries", Icon: Mail, match: (p, q) => p.startsWith("/admin/enquiries") && q.get("type") === "messages" },
  { href: "/admin/gallery", label: "Gallery", Icon: Images, match: (p) => p.startsWith("/admin/gallery") },
  { href: "/admin/settings#amenities", label: "Amenities", Icon: Sparkles, match: () => false },
  { href: "/admin/settings#content", label: "Website Content", Icon: FileText, match: () => false },
  { href: "/admin/users", label: "Users", Icon: Users, match: (p) => p.startsWith("/admin/users") },
  { href: "/admin/settings", label: "Settings", Icon: Settings, match: (p) => p.startsWith("/admin/settings") },
];

function greeting() {
  const h = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }));
  return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
}

function Shell({ children, email, dbReady }: { children: React.ReactNode; email: string; dbReady: boolean }) {
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const [newCount, setNewCount] = useState(0);
  const [hello, setHello] = useState("Welcome");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setHello(greeting()), []);
  useEffect(() => {
    setOpen(false); setMenu(false);
    fetch("/api/admin/stats", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => d && setNewCount(d.newCount || 0)).catch(() => {});
  }, [path]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = async () => {
    await fetch("/api/account/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  };
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/admin/enquiries?type=bookings&q=${encodeURIComponent(q.trim())}`);
  };

  const nav = (
    <nav className="relative flex h-full flex-col overflow-hidden bg-[#0F2E23] text-ivory">
      {/* palm-and-house picture fading in at the bottom, like the design */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64">
        <Image src="/images/evening-exterior.webp" alt="" fill sizes="260px" className="object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F2E23] via-[#0F2E23]/60 to-transparent" />
      </div>
      <Link href="/admin" className="relative flex items-center gap-3 px-5 pb-6 pt-6">
        <Image src="/images/logo-96.webp" alt="SS Residency" width={46} height={46} className="rounded-full shadow-lg" />
        <div className="leading-tight">
          <p className="font-serif text-xl text-ivory">SS Residency</p>
          <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-gold">Holiday Homes</p>
        </div>
      </Link>
      <ul className="relative flex-1 space-y-1 overflow-y-auto px-3">
        {NAV.map(({ href, label, Icon, match }) => {
          const active = match(path, params);
          return (
            <li key={label}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] transition ${
                  active ? "border border-gold/50 bg-gold/15 font-semibold text-ivory shadow-inner" : "border border-transparent text-ivory/80 hover:bg-white/5 hover:text-ivory"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} /> {label}
                {label === "Bookings" && newCount > 0 && <span className="ml-auto rounded-full bg-gold px-2 text-[11px] font-bold text-forest">{newCount}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="relative space-y-1 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-ivory backdrop-blur hover:bg-white/20"><Globe className="h-4 w-4" /> Open Website</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-ivory/85 hover:bg-white/10"><LogOut className="h-4 w-4" /> Log out</button>
      </div>
    </nav>
  );

  return (
    <div className="admin-root min-h-screen bg-[#F3EFE4] font-sans text-charcoal">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{nav}</aside>
      {open && <div className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 transition-transform lg:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}>{nav}</aside>

      <div className="lg:pl-64">
        <header className="relative overflow-hidden bg-[#0F2E23] text-ivory">
          <div className="pointer-events-none absolute inset-0 opacity-25">
            <Image src="/images/hero-2.webp" alt="" fill sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2E23] via-[#0F2E23]/90 to-[#0F2E23]/70" />
          <div className="relative flex flex-wrap items-center gap-3 px-4 py-4 lg:px-8 lg:py-5">
            <button onClick={() => setOpen(!open)} className="rounded-lg p-1 lg:hidden" aria-label="Open menu">{open ? <X /> : <Menu />}</button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-sans text-xl font-bold sm:text-2xl">{hello}, Admin 👋</h1>
              <p className="truncate text-xs text-ivory/75 sm:text-sm">Welcome back to SS Residency Holiday Homes</p>
            </div>
            <form onSubmit={search} className="order-last flex w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 sm:order-none sm:w-64">
              <Search className="h-4 w-4 text-ivory/70" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guest name or phone…" className="w-full bg-transparent text-sm text-ivory placeholder:text-ivory/60 focus:outline-none" aria-label="Search bookings" />
            </form>
            <Link href="/admin/enquiries?type=bookings&status=new" className="relative rounded-full p-2 hover:bg-white/10" aria-label={`${newCount} new requests`}>
              <Bell className="h-5 w-5" />
              {newCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold">{newCount}</span>}
            </Link>
            <div ref={menuRef} className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-white/10" aria-expanded={menu}>
                <Image src="/images/logo-96.webp" alt="" width={34} height={34} className="rounded-full ring-2 ring-gold/60" />
                <span className="hidden text-sm font-semibold sm:inline">Admin</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {menu && (
                <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl bg-white text-charcoal shadow-xl">
                  <p className="truncate border-b border-charcoal/10 px-4 py-3 text-xs text-charcoal-500">Logged in as<br /><span className="font-semibold text-charcoal">{email}</span></p>
                  <Link href="/" className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-ivory"><Globe className="h-4 w-4" /> Open Website</Link>
                  <Link href="/admin/settings" className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-ivory"><Settings className="h-4 w-4" /> Settings & Password</Link>
                  <button onClick={logout} className="flex w-full items-center gap-2 px-4 py-3 text-sm text-red-700 hover:bg-red-50"><LogOut className="h-4 w-4" /> Log out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        {!dbReady && <div className="m-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 lg:m-8">The database is not connected yet, so changes cannot be saved.</div>}
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function AdminShell(props: { children: React.ReactNode; email: string; dbReady: boolean }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3EFE4]" />}>
      <Shell {...props} />
    </Suspense>
  );
}
