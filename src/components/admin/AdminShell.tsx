"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  Bell, BedDouble, CalendarCheck, Receipt, Sparkles, Map as MapIcon, Image as ImageIcon, ConciergeBell, IdCard, ChevronDown, CreditCard, Globe, Home, Images, LogOut, Mail, MapPin, Menu, Search, Settings, Star, Users, X,
} from "lucide-react";

type NavItem = { href: string; label: string; Icon: typeof Home; match: (p: string, q: URLSearchParams) => boolean };
const NAV: (NavItem & { group?: string })[] = [
  { href: "/admin", label: "Dashboard", Icon: Home, match: (p) => p === "/admin" },
  { group: "Bookings", href: "/admin/enquiries?type=bookings", label: "Bookings", Icon: CalendarCheck, match: (p, q) => p.startsWith("/admin/enquiries") && (q.get("type") || "bookings") === "bookings" },
  { href: "/admin/enquiries?type=services", label: "Service Requests", Icon: ConciergeBell, match: (p, q) => p.startsWith("/admin/enquiries") && q.get("type") === "services" },
  { href: "/admin/guests", label: "Guest Register", Icon: IdCard, match: (p) => p.startsWith("/admin/guests") || p.startsWith("/admin/users") },
  { href: "/admin/enquiries?type=messages", label: "Messages", Icon: Mail, match: (p, q) => p.startsWith("/admin/enquiries") && q.get("type") === "messages" },
  { group: "Money", href: "/admin/billing", label: "Billing", Icon: Receipt, match: (p) => p.startsWith("/admin/billing") },
  { href: "/admin/payments", label: "Payments", Icon: CreditCard, match: (p) => p.startsWith("/admin/payments") },
  { group: "Website", href: "/admin/accommodations", label: "Rooms", Icon: BedDouble, match: (p) => p.startsWith("/admin/accommodations") },
  { href: "/admin/services", label: "Services", Icon: Sparkles, match: (p) => p.startsWith("/admin/services") },
  { href: "/admin/packages", label: "Tour Packages", Icon: MapIcon, match: (p) => p.startsWith("/admin/packages") },
  { href: "/admin/site-images", label: "Photos & Video", Icon: ImageIcon, match: (p) => p.startsWith("/admin/site-images") },
  { href: "/admin/gallery", label: "Gallery", Icon: Images, match: (p) => p.startsWith("/admin/gallery") },
  { href: "/admin/reviews", label: "Reviews", Icon: Star, match: (p) => p.startsWith("/admin/reviews") },
  { href: "/admin/settings", label: "Settings", Icon: Settings, match: (p) => p.startsWith("/admin/settings") },
];

function Shell({ children, email, dbReady }: { children: React.ReactNode; email: string; dbReady: boolean }) {
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const [newCount, setNewCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false); setMenu(false); setSearchOpen(false);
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
    <nav className="relative flex h-full flex-col overflow-hidden bg-[#0E2A20] text-ivory">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]">
        <Image src="/images/evening-exterior.webp" alt="" fill sizes="260px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E2A20] via-[#0E2A20]/40 to-[#0E2A20]/70" />
      </div>
      <Link href="/admin" className="relative flex flex-col items-center px-5 pb-5 pt-6 text-center">
        <Image src="/images/logo-96.webp" alt="SS Residency" width={58} height={58} className="rounded-full shadow-lg ring-2 ring-gold/40" />
        <p className="mt-2 font-serif text-2xl leading-none text-ivory">SS Residency</p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">Holiday Homes</p>
      </Link>
      <ul className="relative flex-1 space-y-0.5 overflow-y-auto px-3 pb-2">
        {NAV.map(({ href, label, Icon, match, group }) => {
          const active = match(path, params);
          return (
            <li key={label}>
              {group && <p className="px-4 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gold/70">{group}</p>}
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-2 text-[14.5px] transition ${
                  active ? "bg-gradient-to-r from-[#E2C27F] to-[#C9A25E] font-semibold text-[#1d2a22] shadow-md" : "text-ivory/85 hover:bg-white/5 hover:text-ivory"
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={1.8} /> {label}
                {label === "Bookings" && newCount > 0 && <span className={`ml-auto rounded-full px-2 text-[11px] font-bold ${active ? "bg-forest text-ivory" : "bg-gold text-forest"}`}>{newCount}</span>}
              </Link>
            </li>
          );
        })}
        <li>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-[15px] text-ivory/85 hover:bg-white/5"><LogOut className="h-[19px] w-[19px]" strokeWidth={1.8} /> Logout</button>
        </li>
      </ul>
      <div className="relative px-5 pb-4 pt-3">
        <p className="flex items-center gap-1.5 text-xs text-ivory/85"><MapPin className="h-3.5 w-3.5" /> Kadapra, Thiruvalla, Kerala</p>
        <Link href="/" className="mt-3 flex items-center justify-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-white/25"><Globe className="h-4 w-4" /> Open Website</Link>
      </div>
    </nav>
  );

  return (
    <div className="admin-root min-h-screen bg-[#F3EFE4] font-sans text-charcoal">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{nav}</aside>
      {open && <div className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 transition-transform lg:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}>{nav}</aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 bg-[#0E2A20] text-ivory shadow-md">
          <div className="flex items-center gap-2 px-3 py-2.5 sm:gap-3 lg:px-6">
            <button onClick={() => setOpen(!open)} className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden" aria-label="Open menu">{open ? <X /> : <Menu />}</button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-lg leading-tight text-gold-light sm:text-2xl">🌴 SS Residency Holiday Homes</p>
              <p className="hidden text-xs text-ivory/70 sm:block">Admin Dashboard</p>
            </div>
            <form onSubmit={search} className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 md:flex md:w-72">
              <Search className="h-4 w-4 text-ivory/70" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search bookings, guests…" className="w-full bg-transparent text-sm text-ivory placeholder:text-ivory/60 focus:outline-none" aria-label="Search bookings" />
            </form>
            <button onClick={() => setSearchOpen(!searchOpen)} className="rounded-full p-2 hover:bg-white/10 md:hidden" aria-label="Search"><Search className="h-5 w-5" /></button>
            <Link href="/admin/enquiries?type=bookings&status=new" className="relative rounded-full p-2 hover:bg-white/10" aria-label={`${newCount} new requests`}>
              <Bell className="h-5 w-5" />
              {newCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold">{newCount}</span>}
            </Link>
            <div ref={menuRef} className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-1 hover:bg-white/10 sm:pr-2" aria-expanded={menu} aria-label="Account menu">
                <Image src="/images/logo-96.webp" alt="" width={36} height={36} className="rounded-full ring-2 ring-gold/60" />
                <span className="hidden text-left leading-tight sm:block"><span className="block text-sm font-semibold">Admin</span><span className="block text-[11px] text-ivory/65">Property Manager</span></span>
                <ChevronDown className="hidden h-4 w-4 sm:block" />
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
          {searchOpen && (
            <form onSubmit={search} className="flex items-center gap-2 border-t border-white/10 px-4 py-2 md:hidden">
              <Search className="h-4 w-4 text-ivory/70" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search guest name or phone…" className="w-full bg-transparent py-1 text-sm text-ivory placeholder:text-ivory/60 focus:outline-none" />
            </form>
          )}
        </header>
        {!dbReady && <div className="m-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 lg:m-8">The database is not connected yet, so changes cannot be saved.</div>}
        <main className="p-3 sm:p-4 lg:p-6">{children}</main>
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
