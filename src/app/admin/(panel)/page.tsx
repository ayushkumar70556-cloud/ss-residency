"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BedDouble, CalendarCheck, CalendarX2, IndianRupee, Users } from "lucide-react";
import { ErrorBox, Loading, api } from "@/components/admin/ui";

type Recent = { _id: string; fullName?: string; checkIn?: string; checkOut?: string; accommodation?: string; status: string; createdAt: string };
type Stats = {
  totalBookings: number; newCount: number; rooms: number; users: number; revenueMonth: number;
  status: { confirmed: number; pending: number; completed: number; cancelled: number };
  days: { key: string; label: string; count: number }[];
  recent: Recent[];
};

const STATUS_LABEL: Record<string, { text: string; cls: string }> = {
  new: { text: "Pending", cls: "bg-amber-100 text-amber-800" },
  contacted: { text: "Pending", cls: "bg-amber-100 text-amber-800" },
  confirmed: { text: "Confirmed", cls: "bg-emerald-100 text-emerald-800" },
  closed: { text: "Completed", cls: "bg-sky-100 text-sky-800" },
  cancelled: { text: "Cancelled", cls: "bg-red-100 text-red-700" },
};
const date = (s?: string) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—");
const rupee = (n: number) => "₹" + n.toLocaleString("en-IN");

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-charcoal/5 bg-[#FBF8F1] p-5 shadow-sm ${className}`}>{children}</section>;
}

function StatCard({ value, label, hint, Icon, href, gold = false }: { value: string | number; label: string; hint: string; Icon: typeof Users; href: string; gold?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-2xl bg-[#14402F] p-5 text-ivory shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
      <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-full ${gold ? "bg-gold text-forest" : "bg-white/10 text-gold-light"}`}>
        <Icon className="h-7 w-7" strokeWidth={1.7} />
      </span>
      <span className="min-w-0">
        <span className="block text-3xl font-bold leading-none">{value}</span>
        <span className="mt-1 block text-sm font-medium text-ivory/90">{label}</span>
        <span className="block truncate text-[11px] text-ivory/55">{hint}</span>
      </span>
    </Link>
  );
}

function LineChart({ days }: { days: Stats["days"] }) {
  const max = Math.max(4, ...days.map((d) => d.count));
  const top = Math.ceil(max / 2) * 2;
  const W = 560, H = 200, L = 34, B = 26, T = 10, R = 12;
  const x = (i: number) => L + (i * (W - L - R)) / (days.length - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const pts = days.map((d, i) => `${x(i)},${y(d.count)}`).join(" ");
  const ticks = [0, top / 4, top / 2, (3 * top) / 4, top].map((v) => Math.round(v));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bookings received in the last 7 days">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e4dfd2" />
          <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#5A615D">{t}</text>
        </g>
      ))}
      <polygon points={`${x(0)},${y(0)} ${pts} ${x(days.length - 1)},${y(0)}`} fill="#1f8a4c" opacity="0.08" />
      <polyline points={pts} fill="none" stroke="#1f8a4c" strokeWidth="2.5" strokeLinejoin="round" />
      {days.map((d, i) => (
        <g key={d.key}>
          <circle cx={x(i)} cy={y(d.count)} r="4.5" fill="#1f8a4c" stroke="#fff" strokeWidth="1.5"><title>{`${d.label}: ${d.count} booking${d.count === 1 ? "" : "s"}`}</title></circle>
          <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="11.5" fill="#2A302D">{d.label}</text>
        </g>
      ))}
    </svg>
  );
}

function Donut({ s }: { s: Stats["status"] }) {
  const parts = [
    { label: "Confirmed", v: s.confirmed, c: "#16a34a", help: "Booking is final" },
    { label: "Pending", v: s.pending, c: "#eab308", help: "Waiting for your reply" },
    { label: "Completed", v: s.completed, c: "#3b82f6", help: "Guest has stayed" },
    { label: "Cancelled", v: s.cancelled, c: "#ef4444", help: "Will not come" },
  ];
  const total = parts.reduce((a, p) => a + p.v, 0);
  const r = 52, C = 2 * Math.PI * r;
  let off = 0;
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#e7e3d8" strokeWidth="18" />
          {total > 0 && parts.map((p) => {
            const len = (p.v / total) * C;
            const el = <circle key={p.label} cx="70" cy="70" r={r} fill="none" stroke={p.c} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />;
            off += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div><p className="text-3xl font-bold text-forest">{total}</p><p className="text-xs text-charcoal-500">Bookings</p></div>
        </div>
      </div>
      <ul className="w-full space-y-3">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-3">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: p.c }} />
            <span className="flex-1"><span className="block text-sm font-medium">{p.label}</span><span className="block text-[11px] text-charcoal-500">{p.help}</span></span>
            <span className="text-sm font-bold">{p.v}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  const [importing, setImporting] = useState(false);
  const load = () => api("/api/admin/stats", "GET").then(setS).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const importRooms = async () => {
    setImporting(true);
    try { await api("/api/admin/import-demo", "POST"); await load(); } catch (e) { setErr((e as Error).message); } finally { setImporting(false); }
  };

  if (err) return <ErrorBox msg={err} />;
  if (!s) return <Loading />;

  return (
    <div className="space-y-6">
      {s.rooms === 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm"><b>No rooms added yet.</b> Add the website&apos;s room list to your dashboard with one click, then edit prices and photos anytime.</p>
          <button onClick={importRooms} disabled={importing} className="shrink-0 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-ivory disabled:opacity-60">{importing ? "Adding…" : "Add rooms"}</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard value={s.totalBookings} label="Total Bookings" hint="All booking requests" Icon={CalendarCheck} href="/admin/enquiries?type=bookings" />
        <StatCard value={s.newCount} label="New Requests" hint="Not replied yet" Icon={Users} href="/admin/enquiries?type=bookings&status=new" />
        <StatCard value={s.rooms} label="Total Rooms" hint="Shown on the website" Icon={BedDouble} href="/admin/accommodations" />
        <StatCard value={rupee(s.revenueMonth)} label="Earnings (This Month)" hint="From amounts you entered" Icon={IndianRupee} href="/admin/enquiries?type=bookings&status=confirmed" gold />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-sans text-lg font-bold text-charcoal">Bookings this week</h2>
            <span className="text-xs text-charcoal-500">Last 7 days</span>
          </div>
          <LineChart days={s.days} />
        </Panel>
        <Panel>
          <h2 className="mb-4 font-sans text-lg font-bold text-charcoal">Booking Status</h2>
          <Donut s={s.status} />
        </Panel>
      </div>

      <Panel>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-sans text-lg font-bold text-charcoal">Latest Bookings</h2>
          <Link href="/admin/enquiries?type=bookings" className="flex items-center gap-1 text-sm font-semibold text-forest">See all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {s.recent.length === 0 ? (
          <div className="py-10 text-center">
            <CalendarX2 className="mx-auto h-10 w-10 text-charcoal-500" strokeWidth={1.4} />
            <p className="mt-3 font-semibold">No bookings yet</p>
            <p className="text-sm text-charcoal-500">When a guest books on the website, it will show here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead><tr className="bg-[#EFE9DA] text-xs uppercase tracking-wide text-charcoal-500">
                <th className="rounded-l-lg px-4 py-3">Guest Name</th><th className="px-4 py-3">Check-in</th><th className="px-4 py-3">Check-out</th><th className="px-4 py-3">Room</th><th className="rounded-r-lg px-4 py-3">Status</th>
              </tr></thead>
              <tbody>
                {s.recent.map((r) => {
                  const st = STATUS_LABEL[r.status] || STATUS_LABEL.new;
                  return (
                    <tr key={r._id} className="border-b border-charcoal/5 last:border-0">
                      <td className="px-4 py-3 font-medium"><Link href={`/admin/enquiries?type=bookings&q=${encodeURIComponent(r.fullName || "")}`} className="hover:underline">{r.fullName || "Guest"}</Link></td>
                      <td className="px-4 py-3">{date(r.checkIn)}</td>
                      <td className="px-4 py-3">{date(r.checkOut)}</td>
                      <td className="px-4 py-3">{r.accommodation || "Any"}</td>
                      <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>{st.text}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
