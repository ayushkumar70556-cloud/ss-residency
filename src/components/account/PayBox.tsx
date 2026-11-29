"use client";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, Smartphone } from "lucide-react";

type Quote = {
  enabled: boolean; razorpay: boolean; demo?: boolean; upi: { id: string; name: string } | null;
  priced: boolean; reason?: "room" | "price"; price?: number; nights?: number; total?: number; advancePercent?: number; payNow?: number; paid?: number;
  paymentStatus: "unpaid" | "pending" | "paid"; status: string; ref: string;
};
declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void } } }

const rupee = (n = 0) => "₹" + n.toLocaleString("en-IN");
function loadCheckout() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/** Payment panel for one booking: online (Razorpay) and/or UPI, with the amount worked out by the server. */
export default function PayBox({ bookingId, whatsapp, compact = false }: { bookingId: string; whatsapp?: string; compact?: boolean }) {
  const [q, setQ] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [method, setMethod] = useState<"upi" | "card">("upi");

  const load = useCallback(() => fetch(`/api/payments/${bookingId}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(setQ).catch(() => setQ(null)), [bookingId]);
  useEffect(() => { load(); }, [load]);

  if (!q || !q.enabled || q.status === "cancelled") return null;

  const box: React.CSSProperties = { marginTop: 14, padding: compact ? "14px 16px" : "18px 20px", borderRadius: 14, background: "rgba(197,164,109,.10)", border: "1px solid rgba(197,164,109,.35)", fontSize: 14.5 };

  if (q.paymentStatus === "paid" && (q.payNow ?? 0) <= 0) {
    return <div style={{ ...box, background: "#e9f6ee", borderColor: "#b9e0c7", color: "#1b6b3a", display: "flex", gap: 10, alignItems: "center" }}><CheckCircle2 size={20} /> <b>Payment received{q.paid ? ` — ${rupee(q.paid)}` : ""}.</b> Thank you!</div>;
  }
  if (!q.priced) {
    return (
      <div style={box}>
        <b style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--ink)" }}><CreditCard size={18} /> Payment</b>
        <p style={{ margin: "6px 0 0", color: "var(--mu)" }}>
          {q.reason === "room" ? "Choose a room to see the price and pay online." : "Our hosts will confirm the price with you first. You can pay here from My Bookings after that."}
        </p>
      </div>
    );
  }

  const payOnline = async () => {
    setBusy(true); setMsg(null);
    try {
      const ok = await loadCheckout();
      if (!ok || !window.Razorpay) throw new Error("Payment window could not load. Check your internet and try again.");
      const r = await fetch(`/api/payments/${bookingId}/order`, { method: "POST" });
      const o = await r.json();
      if (!r.ok) throw new Error(o.error || "Could not start the payment");
      const rz = new window.Razorpay({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency,
        name: "SS Residency Holiday Homes", description: o.description, prefill: o.prefill,
        theme: { color: "#12382B" },
        handler: async (resp: Record<string, string>) => {
          const v = await fetch(`/api/payments/${bookingId}/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) });
          const d = await v.json().catch(() => ({}));
          setMsg(v.ok ? { t: "Payment successful! Our hosts have been informed.", ok: true } : { t: d.error || "Payment could not be verified", ok: false });
          load();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", (resp) => setMsg({ t: resp.error?.description || "Payment failed. No money was taken — please try again.", ok: false }));
      rz.open();
    } catch (e) {
      setMsg({ t: (e as Error).message, ok: false });
    } finally {
      setBusy(false);
    }
  };

  const payDemo = async () => {
    setBusy(true); setMsg(null);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      const r = await fetch(`/api/payments/${bookingId}/demo`, { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Demo payment failed");
      setDemoOpen(false);
      setMsg({ t: `Payment successful (demo) — ref ${d.payId}. Our hosts have been informed.`, ok: true });
      load();
    } catch (e) { setMsg({ t: (e as Error).message, ok: false }); } finally { setBusy(false); }
  };

  const upiLink = q.upi ? `upi://pay?pa=${encodeURIComponent(q.upi.id)}&pn=${encodeURIComponent(q.upi.name)}&am=${q.payNow}&cu=INR&tn=${encodeURIComponent("SS Residency booking " + q.ref)}` : "";
  const waText = encodeURIComponent(`Hello, I paid ${rupee(q.payNow)} by UPI for booking ${q.ref}. Sharing the screenshot.`);

  return (
    <div style={box}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
        <b style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--ink)" }}><CreditCard size={18} /> Pay for your stay</b>
        <span style={{ color: "var(--mu)", fontSize: 13 }}>{rupee(q.price)} × {q.nights} night{(q.nights ?? 0) > 1 ? "s" : ""} = <b style={{ color: "var(--ink)" }}>{rupee(q.total)}</b></span>
      </div>
      <p style={{ margin: "6px 0 12px", color: "var(--mu)" }}>
        {q.advancePercent && q.advancePercent < 100 ? <>Pay <b style={{ color: "var(--ink)" }}>{rupee(q.payNow)}</b> now as advance ({q.advancePercent}%). The rest at the property.</> : <>Amount to pay: <b style={{ color: "var(--ink)" }}>{rupee(q.payNow)}</b></>}
        {q.paid ? <> Already paid: {rupee(q.paid)}.</> : null}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {q.razorpay && (
          <button type="button" className="btn dark" onClick={payOnline} disabled={busy}>
            {busy ? <><Loader2 size={16} className="spin" /> Opening…</> : <><ShieldCheck size={16} /> Pay {rupee(q.payNow)} online</>}
          </button>
        )}
        {q.upi && (
          <a className="btn line" href={upiLink}><Smartphone size={16} /> Pay by UPI app</a>
        )}
        {q.demo && (
          <button type="button" className="btn dark" onClick={() => setDemoOpen(true)}><ShieldCheck size={16} /> Pay {rupee(q.payNow)} now</button>
        )}
      </div>
      {q.demo && <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "var(--mu)" }}>🧪 Demo mode — the payment screen is a preview. No real money is charged.</p>}
      {demoOpen && (
        <div role="dialog" aria-modal="true" aria-label="Demo payment" onClick={() => !busy && setDemoOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(10,20,15,.55)", display: "grid", placeItems: "center", padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 380, background: "#fff", borderRadius: 18, overflow: "hidden", boxShadow: "0 30px 80px -20px rgba(0,0,0,.5)", color: "#1d2a22" }}>
            <div style={{ background: "#12382B", color: "#F8F4E9", padding: "16px 20px" }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>SS Residency Holiday Homes</div>
              <div style={{ fontSize: 26, fontWeight: 800, marginTop: 2 }}>{rupee(q.payNow)}</div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Advance for booking {q.ref}</div>
            </div>
            <div style={{ padding: 18 }}>
              <div style={{ background: "#fff7e0", border: "1px solid #f0d88a", borderRadius: 10, padding: "8px 10px", fontSize: 12.5, marginBottom: 14 }}>🧪 <b>Demo payment</b> — nothing will be charged.</div>
              {(["upi", "card"] as const).map((m) => (
                <label key={m} style={{ display: "flex", gap: 10, alignItems: "center", padding: "12px 14px", border: `1.5px solid ${method === m ? "#12382B" : "#e5e5e5"}`, borderRadius: 12, marginBottom: 10, cursor: "pointer", fontSize: 14.5 }}>
                  <input type="radio" name="pm" checked={method === m} onChange={() => setMethod(m)} />
                  {m === "upi" ? <><Smartphone size={18} /> UPI (GPay, PhonePe, Paytm)</> : <><CreditCard size={18} /> Debit / Credit card</>}
                </label>
              ))}
              <button type="button" className="btn dark" style={{ width: "100%", justifyContent: "center", marginTop: 6 }} disabled={busy} onClick={payDemo}>
                {busy ? <><Loader2 size={16} className="spin" /> Processing…</> : <>Pay {rupee(q.payNow)}</>}
              </button>
              <button type="button" onClick={() => setDemoOpen(false)} disabled={busy} style={{ width: "100%", marginTop: 8, background: "none", border: 0, color: "#666", fontSize: 13.5, cursor: "pointer", padding: 8 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {q.razorpay && <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "var(--mu)" }}>Secure payment by Razorpay — UPI, cards, net-banking and wallets.</p>}
      {q.upi && (
        <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "var(--mu)" }}>
          UPI ID: <b style={{ color: "var(--ink)", userSelect: "all" }}>{q.upi.id}</b>. The UPI button works on phones. After paying by UPI,{" "}
          {whatsapp ? <a className="ulink" href={`https://wa.me/${whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer">send the screenshot on WhatsApp</a> : "send the screenshot to our hosts"} so we can mark it paid.
        </p>
      )}
      {!q.razorpay && !q.upi && !q.demo && <p style={{ margin: 0, fontSize: 13, color: "var(--mu)" }}>Online payment will be available soon. Our hosts will share payment details on WhatsApp.</p>}
      {msg && <p role="status" style={{ margin: "10px 0 0", fontWeight: 600, color: msg.ok ? "#1b6b3a" : "#a3261c" }}>{msg.t}</p>}
    </div>
  );
}
