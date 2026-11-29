"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { BedDouble, Images, Inbox, Star, TrendingUp } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle } from "@/components/admin/ui";

type Stats = { total: number; last30: number; byStatus: { _id: string; count: number }[]; daily: { _id: string; count: number }[]; bySource: { _id: string; count: number }[]; rooms: number; photos: number; reviews: number };

export default function Overview() {
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" }).then(async (r) => { const d = await r.json(); r.ok ? setS(d) : setErr(d.error || "Failed"); }).catch((e) => setErr(e.message));
  }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!s) return <Loading />;

  const status = (k: string) => s.byStatus.find((x) => x._id === k)?.count || 0;
  // Fill 30 days for the chart
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 29 + i);
    const key = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    return { key, count: s.daily.find((x) => x._id === key)?.count || 0 };
  });
  const max = Math.max(1, ...days.map((d) => d.count));
  const tiles = [
    { label: "New enquiries", value: status("new"), Icon: Inbox, href: "/admin/enquiries" },
    { label: "Last 30 days", value: s.last30, Icon: TrendingUp, href: "/admin/enquiries" },
    { label: "Accommodation", value: s.rooms, Icon: BedDouble, href: "/admin/accommodations" },
    { label: "Gallery photos", value: s.photos, Icon: Images, href: "/admin/gallery" },
    { label: "Published reviews", value: s.reviews, Icon: Star, href: "/admin/reviews" },
  ];

  return (
    <>
      <PageTitle title="Overview" sub="Enquiry activity and website content at a glance" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {tiles.map(({ label, value, Icon, href }) => (
          <Link key={label} href={href}><Card className="transition hover:border-gold">
            <Icon className="h-5 w-5 text-gold-dark" strokeWidth={1.5} />
            <p className="mt-4 font-serif text-4xl text-forest">{value}</p>
            <p className="text-xs uppercase tracking-[0.14em] text-charcoal-500">{label}</p>
          </Card></Link>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <h2 className="text-2xl text-forest">Enquiries — last 30 days</h2>
          <div className="mt-6 flex h-48 items-end gap-1" role="img" aria-label="Daily enquiries chart">
            {days.map((d) => (
              <div key={d.key} className="group relative flex-1">
                <div className="w-full bg-forest/80 transition group-hover:bg-gold" style={{ height: `${(d.count / max) * 180 + 2}px` }} />
                <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-charcoal px-2 py-0.5 text-[10px] text-white group-hover:block">{d.key.slice(5)}: {d.count}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-2xl text-forest">By status</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {["new", "contacted", "confirmed", "cancelled", "closed"].map((k) => (
              <li key={k} className="flex justify-between border-b border-charcoal/5 pb-2 capitalize"><span>{k}</span><span className="font-semibold">{status(k)}</span></li>
            ))}
            <li className="flex justify-between pt-2 font-semibold"><span>Total</span><span>{s.total}</span></li>
          </ul>
        </Card>
      </div>
    </>
  );
}
