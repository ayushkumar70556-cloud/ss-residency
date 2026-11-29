"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BarChart3, BedDouble, Globe, Images, Inbox, LogOut, Menu, Settings, Star, X, ExternalLink } from "lucide-react";
import { Monogram } from "../ui/Logo";

const NAV = [
  { href: "/admin", label: "Overview", Icon: BarChart3 },
  { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox },
  { href: "/admin/accommodations", label: "Accommodation", Icon: BedDouble },
  { href: "/admin/gallery", label: "Gallery", Icon: Images },
  { href: "/admin/reviews", label: "Reviews", Icon: Star },
  { href: "/admin/settings", label: "Settings & Content", Icon: Settings },
];

export default function AdminShell({ children, email, dbReady }: { children: React.ReactNode; email: string; dbReady: boolean }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const logout = async () => {
    await fetch("/api/account/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };
  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-6 py-6">
        <Monogram className="h-11 w-11" />
        <div><p className="font-serif text-xl text-ivory">SS Residency</p><p className="text-[9px] uppercase tracking-[0.3em] text-gold">Admin</p></div>
      </div>
      <ul className="flex-1 space-y-1 px-3">
        {NAV.map(({ href, label, Icon }) => {
          const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-4 py-3 text-sm transition ${active ? "bg-ivory/10 text-gold" : "text-ivory/75 hover:bg-ivory/5 hover:text-ivory"}`}>
                <Icon className="h-4 w-4" strokeWidth={1.6} /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-ivory/10 p-3">
        <Link href="/" className="flex items-center gap-3 px-4 py-3 text-sm text-ivory/75 hover:text-ivory"><ExternalLink className="h-4 w-4" /> View website</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-ivory/75 hover:text-ivory"><LogOut className="h-4 w-4" /> Sign out</button>
        <p className="truncate px-4 pt-2 text-[11px] text-ivory/40">{email}</p>
      </div>
    </nav>
  );
  return (
    <div className="admin-root min-h-screen bg-[#F4F1E8] font-sans">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-forest lg:block">{nav}</aside>
      {open && <div className="fixed inset-0 z-40 bg-charcoal/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-forest transition-transform lg:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}>{nav}</aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-charcoal/10 bg-white/90 px-4 backdrop-blur lg:px-8">
          <button onClick={() => setOpen(!open)} className="lg:hidden" aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
          <p className="text-sm text-charcoal-500">Owner dashboard</p>
          <Link href="/" className="flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory transition hover:bg-forest/90"><Globe className="h-4 w-4" /> Website</Link>
        </header>
        {!dbReady && <div className="m-4 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 lg:m-8">MongoDB is not configured. Set <code>MONGODB_URI</code> in <code>.env.local</code> and run <code>npm run seed</code>.</div>}
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
