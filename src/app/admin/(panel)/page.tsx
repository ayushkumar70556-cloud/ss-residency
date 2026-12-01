"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, ArrowDownRight, BedDouble, CalendarCheck, CalendarDays, CalendarPlus, CalendarX2, Eye, ImagePlus,
  IndianRupee, MapPin, Receipt, MessageCircle, Pencil, Star, Users, Globe, Mail, CheckCircle2, XCircle, Zap, Activity,
} from "lucide-react";
import { ErrorBox, Loading, api } from "@/components/admin/ui";

type Day = { key: string; label: string; count: number };
type Booking = { _id: string; fullName?: string; phone?: string; checkIn?: string; checkOut?: string; accommodation?: string; status: string; amount?: number; guests?: number; adults?: number; children?: number; createdAt: string };
type Stats = {
  range: number; totalBookings: number; bookingsChange: number | null; newCount: number;
  totalRooms: number; occupiedRooms: number; availableRooms: number; occupancy: number;
  guestsMonth: number; guestsChange: number | null; revenueMonth: number; revenueChange: number | null;
  months: { key: string; label: string; sum: number }[];
  status: { confirmed: number; pending: number; completed: number; cancelled: number };
  days: Day[]; prevDays: Day[]; recent: Booking[]; upcoming: Booking[];
  feed: { kind: string; title: string; sub: string; at: string }[];
  roomCards: { _id: string; name: string; capacity: string; image: string; published: boolean; occupied: number }[];
};

const STATUS_UI: Record<string, { text: string; cls: string }> = {
  new: { text: "Pending", cls: "bg-amber-100 text-amber-800" },
  contacted: { text: "Pending", cls: "bg-amber-100 text-amber-800" },
  confirmed: { text: "Confirmed", cls: "bg-emerald-100 text-emerald-800" },
  closed: { text: "Completed", cls: "bg-sky-100 text-sky-800" },
  cancelled: { text: "Cancelled", cls: "bg-red-100 text-red-700" },
};
const dt = (s?: string, y = false) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(y ? { year: "numeric" } : {}) }) : "—");
const rupee = (n: number) => "₹" + n.toLocaleString("en-IN");
const short = (n: number) => (n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 ? 1 : 0)}L` : n >= 1000 ? `₹${Math.round(n / 1000)}K` : `₹${n}`);
const room = (a?: string) => (!a || a === "No preference" ? "Any room" : a);
const guestsOf = (b: Booking) => b.guests ?? (b.adults ?? 0) + (b.children ?? 0);
const initials = (n?: string) => (n || "G").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
function ago(s: string) {
  const m = Math.round((Date.now() - +new Date(s)) / 60000);
  if (m < 1) return "just now"; if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24); return d === 1 ? "Yesterday" : dt(s);
}
function greeting() {
  const h = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }));
  return h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
}

/* ---------- small building blocks ---------- */
function Panel({ title, icon: Icon, action, children, className = "" }: { title: string; icon?: typeof Users; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-[#e8dfca] bg-[#FCF9F2] p-4 shadow-[0_6px_20px_-12px_rgba(60,40,10,.35)] sm:p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-serif text-xl text-[#1d2a22] sm:text-2xl">{Icon && <Icon className="h-5 w-5 text-gold-dark" strokeWidth={2} />}{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
const SeeAll = ({ href, text = "View All" }: { href: string; text?: string }) => (
  <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#8a6a2f] hover:underline">{text} <ArrowRight className="h-4 w-4" /></Link>
);
function Change({ v, suffix = "vs last month" }: { v: number | null; suffix?: string }) {
  if (v === null) return <span className="text-[11px] text-charcoal-500">{suffix.replace("vs ", "No data for ")}</span>;
  const up = v >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${up ? "text-emerald-700" : "text-red-600"}`}>
      {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}{up ? "+" : ""}{v}% <span className="font-normal text-charcoal-500">{suffix}</span>
    </span>
  );
}
function StatCard({ value, label, foot, Icon, href, tone }: { value: string | number; label: string; foot: React.ReactNode; Icon: typeof Users; href: string; tone: "gold" | "green" | "blue" | "violet" }) {
  const t = {
    gold: ["from-[#FFF4DC] to-[#F7E6C1]", "bg-[#F3D9A4] text-[#8a5a14]"],
    green: ["from-[#E9F6EA] to-[#D6EDD8]", "bg-[#BFE3C4] text-[#1f6b34]"],
    blue: ["from-[#E7F0FB] to-[#D4E4F7]", "bg-[#BFD7F3] text-[#24589b]"],
    violet: ["from-[#EFEAFB] to-[#E0D8F6]", "bg-[#D3C7F2] text-[#5a3aa6]"],
  }[tone];
  return (
    <Link href={href} className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${t[0]} p-3.5 shadow-[0_8px_24px_-14px_rgba(60,40,10,.5)] ring-1 ring-black/5 transition hover:-translate-y-0.5 sm:p-5`}>
      <div className="flex items-start gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full sm:h-12 sm:w-12 ${t[1]}`}><Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} /></span>
        <div className="min-w-0">
          <p className="truncate text-xl font-extrabold leading-none text-[#1d2a22] sm:text-[28px]">{value}</p>
          <p className="mt-1 text-[13px] font-medium text-[#2a302d] sm:text-sm">{label}</p>
        </div>
      </div>
      <div className="mt-2.5">{foot}</div>
      <Icon className="pointer-events-none absolute -bottom-3 -right-3 h-16 w-16 opacity-[0.07]" />
    </Link>
  );
}

/* ---------- charts ---------- */
function LineChart({ now, prev }: { now: Day[]; prev: Day[] }) {
  const max = Math.max(4, ...now.map((d) => d.count), ...prev.map((d) => d.count));
  const top = Math.ceil(max / 4) * 4;
  const W = 600, H = 220, L = 30, B = 26, T = 34, R = 14;
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, now.length - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const line = (a: Day[]) => a.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.count)}`).join(" ");
  const peak = now.reduce((a, d, i) => (d.count > now[a].count ? i : a), 0);
  const every = now.length > 10 ? 5 : 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bookings chart">
      <defs><linearGradient id="gArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#E0A93B" stopOpacity=".35" /><stop offset="1" stopColor="#E0A93B" stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3, 4].map((k) => { const v = (top / 4) * k; return (
        <g key={k}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#ece4d2" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#6b706c">{v}</text></g>
      ); })}
      <path d={line(prev)} fill="none" stroke="#b8bed8" strokeWidth="2" strokeDasharray="0" />
      <path d={`${line(now)} L${x(now.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill="url(#gArea)" />
      <path d={line(now)} fill="none" stroke="#D08F1E" strokeWidth="2.6" strokeLinejoin="round" />
      {now.map((d, i) => (
        <g key={d.key}>
          <circle cx={x(i)} cy={y(d.count)} r={now.length > 10 ? 3 : 4.5} fill="#fff" stroke="#D08F1E" strokeWidth="2"><title>{`${d.label}: ${d.count}`}</title></circle>
          {i % every === 0 || i === now.length - 1 ? <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="11.5" fill="#3b403d">{d.label}</text> : null}
        </g>
      ))}
      {now[peak].count > 0 && (
        <g transform={`translate(${Math.min(Math.max(x(peak), L + 46), W - R - 46)},${y(now[peak].count) - 12})`}>
          <rect x="-46" y="-26" width="92" height="24" rx="6" fill="#6b4a12" />
          <text x="0" y="-10" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">{now[peak].count} booking{now[peak].count > 1 ? "s" : ""} · {now[peak].label}</text>
        </g>
      )}
    </svg>
  );
}
function Ring({ value, label, color, center, size = 150 }: { value: number; label: string; color: string; center: React.ReactNode; size?: number }) {
  const r = 52, C = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-label={label}>
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#ece6d6" strokeWidth="16" />
        <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" strokeDasharray={`${(value / 100) * C} ${C}`} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{center}</div>
    </div>
  );
}
function Donut({ s }: { s: Stats["status"] }) {
  const parts = [
    { label: "Confirmed", v: s.confirmed, c: "#16a34a" },
    { label: "Pending", v: s.pending, c: "#eab308" },
    { label: "Completed", v: s.completed, c: "#3b82f6" },
    { label: "Cancelled", v: s.cancelled, c: "#ef4444" },
  ];
  const total = parts.reduce((a, p) => a + p.v, 0);
  const r = 52, C = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#ece6d6" strokeWidth="18" />
          {total > 0 && parts.map((p) => { const len = (p.v / total) * C; const el = <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.c} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />; off += len; return el; })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-3xl font-extrabold text-[#1d2a22]">{total}</p><p className="text-xs text-charcoal-500">Bookings</p></div></div>
      </div>
      <ul className="w-full space-y-3">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-3 text-[15px]"><span className="h-3 w-3 rounded-full" style={{ background: p.c }} /><span className="flex-1">{p.label}</span><b>{String(p.v).padStart(2, "0")}</b></li>
        ))}
      </ul>
    </div>
  );
}
function Bars({ months }: { months: Stats["months"] }) {
  const max = Math.max(1000, ...months.map((m) => m.sum));
  return (
    <div className="flex h-44 items-end gap-2 sm:gap-3">
      {months.map((m, i) => (
        <div key={m.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[10px] font-semibold text-charcoal-500">{m.sum ? short(m.sum) : ""}</span>
          <div className={`w-full max-w-[42px] rounded-t-md ${i === months.length - 1 ? "bg-gradient-to-t from-[#C98D22] to-[#F2C66B]" : "bg-gradient-to-t from-[#E4BE72] to-[#F6DFA8]"}`} style={{ height: `${Math.max(3, (m.sum / max) * 100)}%` }} title={`${m.label}: ${rupee(m.sum)}`} />
          <span className="text-xs text-[#3b403d]">{m.label}</span>
        </div>
      ))}
    </div>
  );
}

const FEED_ICON: Record<string, { Icon: typeof Users; cls: string }> = {
  booking: { Icon: CalendarCheck, cls: "bg-emerald-100 text-emerald-700" },
  confirmed: { Icon: CheckCircle2, cls: "bg-emerald-100 text-emerald-700" },
  payment: { Icon: IndianRupee, cls: "bg-amber-100 text-amber-700" },
  review: { Icon: Star, cls: "bg-yellow-100 text-yellow-700" },
  message: { Icon: Mail, cls: "bg-blue-100 text-blue-700" },
  cancelled: { Icon: XCircle, cls: "bg-red-100 text-red-600" },
};

/* ---------- page ---------- */
export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  const [range, setRange] = useState(7);
  const [importing, setImporting] = useState(false);
  const [hello, setHello] = useState("Welcome");
  const [today, setToday] = useState("");
  const load = (r = range) => api(`/api/admin/stats?range=${r}`, "GET").then(setS).catch((e) => setErr(e.message));
  useEffect(() => {
    setHello(greeting());
    setToday(new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }));
  }, []);
  useEffect(() => { load(range); }, [range]); // eslint-disable-line react-hooks/exhaustive-deps

  const importRooms = async () => {
    setImporting(true);
    try { await api("/api/admin/import-demo", "POST"); await load(); } catch (e) { setErr((e as Error).message); } finally { setImporting(false); }
  };

  if (err) return <ErrorBox msg={err} />;
  if (!s) return <Loading />;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Greeting banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#123527] text-ivory shadow-lg">
        <Image src="/images/hero-1.webp" alt="" fill priority sizes="(min-width:1024px) 70vw, 100vw" className="object-cover object-center opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E2A20] via-[#0E2A20]/75 to-transparent" />
        <div className="relative flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
          <div>
            <h1 className="font-serif text-3xl leading-tight text-[#F1D89C] sm:text-4xl">{hello}, Admin 👋</h1>
            <p className="mt-1 text-sm text-ivory/90 sm:text-base">Here&apos;s what&apos;s happening at SS Residency today.</p>
          </div>
          {today && <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-black/20 px-4 py-2 text-xs font-semibold backdrop-blur sm:text-sm"><CalendarDays className="h-4 w-4" /> {today}</span>}
        </div>
      </section>

      {s.totalRooms === 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm"><b>No rooms in your dashboard yet.</b> Add the website&apos;s rooms in one click, then change price and photos anytime.</p>
          <button onClick={importRooms} disabled={importing} className="shrink-0 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-ivory disabled:opacity-60">{importing ? "Adding…" : "Add rooms"}</button>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard tone="gold" value={s.totalBookings} label="Total Bookings" Icon={CalendarCheck} href="/admin/enquiries?type=bookings" foot={<Change v={s.bookingsChange} />} />
        <StatCard tone="green" value={`${s.availableRooms}/${s.totalRooms}`} label="Available Rooms" Icon={BedDouble} href="/admin/accommodations" foot={<span className="text-[11px] font-semibold text-emerald-700">{s.occupancy}% booked today</span>} />
        <StatCard tone="blue" value={s.guestsMonth} label="Guests This Month" Icon={Users} href="/admin/users" foot={<Change v={s.guestsChange} />} />
        <StatCard tone="violet" value={rupee(s.revenueMonth)} label="Earnings This Month" Icon={IndianRupee} href="/admin/payments" foot={<Change v={s.revenueChange} />} />
      </div>

      {/* Chart + status */}
      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Panel title="Bookings Overview" action={
          <select value={range} onChange={(e) => setRange(Number(e.target.value))} className="rounded-lg border border-charcoal/15 bg-white px-3 py-1.5 text-sm" aria-label="Time range">
            <option value={7}>Last 7 Days</option><option value={30}>Last 30 Days</option>
          </select>
        }>
          <div className="mb-1 flex gap-4 text-xs text-charcoal-500">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#D08F1E]" /> This period</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#b8bed8]" /> Previous period</span>
          </div>
          <LineChart now={s.days} prev={s.prevDays} />
        </Panel>
        <Panel title="Booking Status"><Donut s={s.status} /></Panel>
      </div>

      {/* Recent bookings */}
      <Panel title="Recent Bookings" icon={CalendarCheck} action={<SeeAll href="/admin/enquiries?type=bookings" text="View All Bookings" />}>
        {s.recent.length === 0 ? (
          <div className="py-10 text-center">
            <CalendarX2 className="mx-auto h-10 w-10 text-charcoal-500" strokeWidth={1.4} />
            <p className="mt-3 font-semibold">No bookings yet</p>
            <p className="text-sm text-charcoal-500">When a guest books on the website, it will show here.</p>
          </div>
        ) : (
          <>
            {/* phone: cards */}
            <ul className="space-y-3 md:hidden">
              {s.recent.map((b) => { const st = STATUS_UI[b.status] || STATUS_UI.new; return (
                <li key={b._id} className="rounded-xl border border-[#ece3cf] bg-white p-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#E9D9B4] text-xs font-bold text-[#6b4a12]">{initials(b.fullName)}</span>
                    <div className="min-w-0 flex-1"><p className="truncate font-semibold">{b.fullName || "Guest"}</p><p className="truncate text-xs text-charcoal-500">{room(b.accommodation)} · {guestsOf(b)} guests</p></div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${st.cls}`}>{st.text}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span>{dt(b.checkIn)} → {dt(b.checkOut)}</span>
                    <b>{b.amount ? rupee(b.amount) : "—"}</b>
                  </div>
                </li>
              ); })}
            </ul>
            {/* tablet / desktop: table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead><tr className="bg-[#F1E8D3] text-[13px] text-[#3b403d]">
                  <th className="rounded-l-lg px-3 py-2.5">#</th><th className="px-3 py-2.5">Guest Name</th><th className="px-3 py-2.5">Room</th><th className="px-3 py-2.5">Check-in</th><th className="px-3 py-2.5">Check-out</th><th className="px-3 py-2.5">Guests</th><th className="px-3 py-2.5">Amount</th><th className="px-3 py-2.5">Status</th><th className="rounded-r-lg px-3 py-2.5 text-center">Actions</th>
                </tr></thead>
                <tbody>
                  {s.recent.map((b, i) => { const st = STATUS_UI[b.status] || STATUS_UI.new; return (
                    <tr key={b._id} className="border-b border-[#efe7d5] last:border-0">
                      <td className="px-3 py-2.5 text-charcoal-500">{String(i + 1).padStart(3, "0")}</td>
                      <td className="px-3 py-2.5"><span className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#E9D9B4] text-[10px] font-bold text-[#6b4a12]">{initials(b.fullName)}</span><span className="font-medium">{b.fullName || "Guest"}</span></span></td>
                      <td className="px-3 py-2.5">{room(b.accommodation)}</td>
                      <td className="px-3 py-2.5">{dt(b.checkIn, true)}</td>
                      <td className="px-3 py-2.5">{dt(b.checkOut, true)}</td>
                      <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{guestsOf(b)}</span></td>
                      <td className="px-3 py-2.5 font-medium">{b.amount ? rupee(b.amount) : "—"}</td>
                      <td className="px-3 py-2.5"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>{st.text}</span></td>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center justify-center gap-2">
                          <Link href={`/admin/enquiries?type=bookings&q=${encodeURIComponent(b.fullName || "")}`} aria-label="Open booking" className="rounded p-1 hover:bg-black/5"><Eye className="h-4 w-4" /></Link>
                          {b.phone && <a href={`https://wa.me/${b.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp guest" className="rounded p-1 text-[#11713a] hover:bg-black/5"><MessageCircle className="h-4 w-4" /></a>}
                        </span>
                      </td>
                    </tr>
                  ); })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panel>

      {/* Occupancy + revenue + activity */}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Occupancy Rate">
          <div className="flex items-center gap-5">
            <Ring value={s.occupancy} label="Occupancy today" color="#D59A2B" size={140} center={<div><p className="text-3xl font-extrabold">{s.occupancy}%</p><p className="text-xs text-charcoal-500">Booked today</p></div>} />
            <ul className="flex-1 space-y-3 text-sm">
              <li className="flex items-center gap-2"><BedDouble className="h-4 w-4 text-[#8a6a2f]" /><span className="flex-1">Total Rooms</span><b className="text-base">{s.totalRooms}</b></li>
              <li className="flex items-center gap-2"><BedDouble className="h-4 w-4 text-emerald-700" /><span className="flex-1">Booked today</span><b className="text-base">{s.occupiedRooms}</b></li>
              <li className="flex items-center gap-2"><BedDouble className="h-4 w-4 text-blue-600" /><span className="flex-1">Free today</span><b className="text-base">{s.availableRooms}</b></li>
            </ul>
          </div>
        </Panel>
        <Panel title="Earnings" icon={IndianRupee} action={<span className="text-xs text-charcoal-500">Last 6 months</span>}>
          <p className="text-2xl font-extrabold">{rupee(s.revenueMonth)} <span className="align-middle text-sm font-normal text-charcoal-500">this month</span></p>
          <div className="mb-3"><Change v={s.revenueChange} /></div>
          <Bars months={s.months} />
        </Panel>
        <Panel title="Recent Activity" icon={Activity} action={<SeeAll href="/admin/enquiries?type=bookings" />} className="lg:col-span-2 xl:col-span-1">
          {s.feed.length === 0 ? <p className="py-6 text-center text-sm text-charcoal-500">Nothing yet. New bookings, payments and reviews will show here.</p> : (
            <ul className="divide-y divide-[#efe7d5]">
              {s.feed.map((f, i) => { const ic = FEED_ICON[f.kind] || { Icon: Pencil, cls: "bg-slate-100 text-slate-600" }; return (
                <li key={i} className="flex items-start gap-3 py-2.5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${ic.cls}`}><ic.Icon className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{f.title}</p>{f.sub && <p className="truncate text-xs text-charcoal-500">{f.sub}</p>}</div>
                  <span className="shrink-0 text-[11px] text-charcoal-500">{ago(f.at)}</span>
                </li>
              ); })}
            </ul>
          )}
        </Panel>
      </div>

      {/* Rooms + upcoming */}
      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Panel title="Room Status" icon={BedDouble} action={<SeeAll href="/admin/accommodations" text="View All Rooms" />}>
          {s.roomCards.length === 0 ? <p className="py-6 text-center text-sm text-charcoal-500">No rooms yet. Use “Add rooms” above.</p> : (
            <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
              {s.roomCards.map((r) => (
                <Link key={r._id} href="/admin/accommodations" className="w-[72%] shrink-0 snap-start overflow-hidden rounded-xl border border-[#ece3cf] bg-white shadow-sm transition hover:shadow-md sm:w-auto">
                  <div className="relative h-28 bg-[#eee6d3]">{r.image && <Image src={r.image} alt={r.name} fill sizes="240px" unoptimized={r.image.startsWith("http")} className="object-cover" />}</div>
                  <div className="p-3">
                    <p className="truncate font-serif text-lg leading-tight">{r.name}</p>
                    <p className="truncate text-xs text-charcoal-500">{r.capacity || "—"}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${r.occupied ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}><span className={`h-2 w-2 rounded-full ${r.occupied ? "bg-red-500" : "bg-emerald-500"}`} />{r.occupied ? "Booked today" : "Available"}</span>
                      {!r.published && <span className="text-[10px] text-charcoal-500">Hidden</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Upcoming Check-ins" icon={CalendarDays}>
          {s.upcoming.length === 0 ? <p className="py-6 text-center text-sm text-charcoal-500">No upcoming check-ins.</p> : (
            <ul className="space-y-2">
              {s.upcoming.map((u) => (
                <li key={u._id}><Link href={`/admin/enquiries?type=bookings&q=${encodeURIComponent(u.fullName || "")}`} className="flex items-center gap-3 rounded-xl border border-[#ece3cf] bg-white p-2.5 hover:shadow-sm">
                  <span className="rounded-lg bg-[#F1E3C2] px-2.5 py-2 text-center text-xs font-bold leading-tight text-[#6b4a12]">{dt(u.checkIn)}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{u.fullName || "Guest"}</span><span className="block truncate text-xs text-charcoal-500">{room(u.accommodation)} · {guestsOf(u)} guests</span></span>
                  <ArrowRight className="h-4 w-4 text-[#8a6a2f]" />
                </Link></li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* Property card + quick actions */}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="relative min-h-[220px] overflow-hidden rounded-2xl text-ivory shadow-lg">
          <Image src="/images/evening-exterior.webp" alt="SS Residency (representative image)" fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute bottom-0 p-5">
            <p className="font-serif text-3xl leading-tight">SS Residency<br />Holiday Homes</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm"><MapPin className="h-4 w-4 text-gold" /> Kadapra, Thiruvalla, Kerala</p>
            <Link href="/" className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/70 bg-black/25 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-black/40">View Website <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </section>
        <Panel title="Quick Actions" icon={Zap}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {[
              { href: "/admin/enquiries?type=bookings&status=new", label: "New Requests", Icon: CalendarPlus },
              { href: "/admin/accommodations", label: "Edit Rooms", Icon: BedDouble },
              { href: "/admin/gallery", label: "Upload Photos", Icon: ImagePlus },
              { href: "/admin/billing/new?kind=invoice", label: "New Invoice", Icon: Receipt },
            ].map(({ href, label, Icon }) => (
              <Link key={label} href={href} className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[#ece3cf] bg-white p-4 text-center text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <Icon className="h-7 w-7 text-[#8a6a2f]" strokeWidth={1.6} />{label}
              </Link>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
