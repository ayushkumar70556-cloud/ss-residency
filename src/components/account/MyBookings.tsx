"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, LogOut, Users, BedDouble } from "lucide-react";
import { useAccount } from "./AccountProvider";
import Arrow from "../ui/Arrow";
import PayBox from "./PayBox";

type B = { _id: string; source: string; checkIn?: string; checkOut?: string; adults?: number; children?: number; guests?: number; accommodation?: string; message?: string; status: string; createdAt: string };

const STATUS: Record<string, { label: string; bg: string; fg: string; note: string }> = {
  new: { label: "Received", bg: "rgba(197,164,109,.18)", fg: "#7a5d2c", note: "Our hosts will contact you shortly." },
  contacted: { label: "In discussion", bg: "#e6eefb", fg: "#1e3f8a", note: "We have reached out — check WhatsApp / phone." },
  confirmed: { label: "Confirmed", bg: "#e3f4ea", fg: "#1b6b3a", note: "Your stay is confirmed. See you soon!" },
  cancelled: { label: "Cancelled", bg: "#fbeaea", fg: "#8a2219", note: "This enquiry was cancelled." },
  closed: { label: "Closed", bg: "#eee", fg: "#555", note: "This enquiry is closed." },
};
const d = (s?: string) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

export default function MyBookings() {
  const router = useRouter();
  const { user, isAdmin, ready, logout } = useAccount();
  const [items, setItems] = useState<B[] | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (isAdmin && !user) { router.replace("/admin"); return; }
    if (!user) { router.replace("/login?next=/account"); return; }
    fetch("/api/account/bookings", { cache: "no-store" }).then((r) => r.json()).then((x) => setItems(x.items || [])).catch(() => setItems([]));
  }, [ready, user, isAdmin, router]);

  if (!ready || !user) return <p style={{ textAlign: "center", color: "var(--mu)" }}>Loading…</p>;

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "end", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div className="eye vis">MY ACCOUNT</div>
          <h1 className="h2">Namaste, {user.name.split(" ")[0]}</h1>
          <p className="lede" style={{ margin: "8px 0 0" }}>{user.email} · {user.phone}</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/#booking" className="btn gold">New booking <Arrow /></Link>
          <button className="btn line" onClick={async () => { await logout(); router.replace("/"); router.refresh(); }}><LogOut size={16} /> Logout</button>
        </div>
      </div>

      <h2 style={{ fontSize: 30, color: "var(--ink)", marginBottom: 16 }}>My booking enquiries</h2>
      {items === null ? <p style={{ color: "var(--mu)" }}>Loading…</p> : items.length === 0 ? (
        <div className="cform" style={{ display: "block", textAlign: "center" }}>
          <p style={{ color: "var(--mu)", margin: "0 0 16px" }}>You haven&apos;t sent any booking enquiries yet.</p>
          <Link href="/#booking" className="btn dark">Plan your stay <Arrow /></Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {items.map((b) => {
            const st = STATUS[b.status] || STATUS.new;
            return (
              <article key={b._id} className="cform" style={{ display: "block", padding: "22px 24px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                  <b style={{ fontFamily: "var(--font-serif)", fontSize: 24, color: "var(--ink)" }}>{b.accommodation && b.accommodation !== "No preference" ? b.accommodation : "Stay enquiry"}</b>
                  <span style={{ background: st.bg, color: st.fg, padding: "4px 12px", borderRadius: 30, fontSize: 12.5, fontWeight: 700 }}>{st.label}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12, fontSize: 14.5, color: "var(--ch)" }}>
                  <span style={{ display: "flex", gap: 6, alignItems: "center" }}><CalendarDays size={16} color="#94743F" />{d(b.checkIn)} → {d(b.checkOut)}</span>
                  <span style={{ display: "flex", gap: 6, alignItems: "center" }}><Users size={16} color="#94743F" />{b.guests ?? `${b.adults ?? 0} adults${b.children ? `, ${b.children} children` : ""}`}</span>
                  <span style={{ display: "flex", gap: 6, alignItems: "center" }}><BedDouble size={16} color="#94743F" />Sent {d(b.createdAt)}</span>
                </div>
                {b.message && <p style={{ margin: "10px 0 0", color: "var(--mu)", fontSize: 14 }}>{b.message}</p>}
                <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--mu)" }}>{st.note}</p>
                {b.source !== "contact-form" && <PayBox bookingId={b._id} whatsapp={process.env.NEXT_PUBLIC_WHATSAPP} compact />}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
