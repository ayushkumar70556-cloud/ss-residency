"use client";
import { useEffect, useState } from "react";
import { BedDouble, CalendarDays, User, Users } from "lucide-react";
import Arrow from "../ui/Arrow";
import { buildWhatsAppUrl, todayISO, addDaysISO, nightsBetween } from "@/lib/whatsapp";
import { useLang } from "../i18n/LangProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { useAccount, saveDraft, takeDraft } from "../account/AccountProvider";
import PayBox from "../account/PayBox";
import IdProof, { type IdProofHandle } from "../account/IdProof";
import { useRef } from "react";

type Props = { whatsapp: string; rooms: string[] };
type F = { checkIn: string; checkOut: string; adults: number; children: number; accommodation: string };

const fmt = (s: string) => new Date(s + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
export const Tick = () => (
  <svg className="tick" viewBox="0 0 24 24" fill="none" stroke="#12382B" strokeWidth="1.2" aria-hidden><circle cx="12" cy="12" r="10" /><path d="m7.5 12 3 3 6-6" /></svg>
);

/** Floating booking enquiry card. Saves to the enquiry API (if configured) and prepares a WhatsApp message. */
export default function BookingWidget({ whatsapp, rooms }: Props) {
  const { t } = useLang();
  const router = useRouter();
  const { user, ready } = useAccount();
  const [apiError, setApiError] = useState("");
  const [today, setToday] = useState("");
  const [f, setF] = useState<F>({ checkIn: "", checkOut: "", adults: 2, children: 0, accommodation: "No preference" });
  const [err, setErr] = useState<{ checkIn?: string; checkOut?: string }>({});
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [bookingId, setBookingId] = useState("");
  const idRef = useRef<IdProofHandle>(null);

  useEffect(() => {
    setToday(todayISO());
    // Coming back from the login page: restore the booking they had filled in
    const draft = takeDraft<F>();
    if (draft) setF((p) => ({ ...p, ...draft }));
  }, []);
  const goLogin = () => {
    saveDraft(f);
    router.push(`/login?reason=booking&next=${encodeURIComponent("/#booking")}`);
  };
  // "Enquire for Rates" buttons elsewhere on the page preselect a room.
  useEffect(() => {
    const on = (e: Event) => { setF((p) => ({ ...p, accommodation: (e as CustomEvent<string>).detail })); setState("idle"); };
    window.addEventListener("ssr:room", on);
    return () => window.removeEventListener("ssr:room", on);
  }, []);

  const set = <K extends keyof F>(k: K, v: F[K]) => {
    setF((p) => {
      const n = { ...p, [k]: v };
      if (k === "checkIn" && n.checkOut && n.checkOut <= String(v)) n.checkOut = "";
      return n;
    });
    setErr((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: typeof err = {};
    if (!f.checkIn) e.checkIn = "Please select a check-in date";
    else if (f.checkIn < today) e.checkIn = "Check-in cannot be in the past";
    if (!f.checkOut) e.checkOut = "Please select a check-out date";
    else if (f.checkIn && f.checkOut <= f.checkIn) e.checkOut = "Check-out must be after check-in";
    setErr(e);
    if (Object.keys(e).length) return;
    // Booking requires an account
    if (!user) { goLogin(); return; }
    setApiError("");
    let guestRecord = "";
    try { guestRecord = (await idRef.current?.ensure()) || ""; } catch { return; }
    setState("loading");
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source: "booking-widget", ...f, guestRecord }) });
      const d = await res.json().catch(() => ({}));
      if (res.status === 401 && d.loginRequired) { setState("idle"); goLogin(); return; }
      if (!res.ok) throw new Error(d.error || "Could not send your enquiry");
      setBookingId(d.id ? String(d.id) : "");
    } catch (e) {
      setApiError((e as Error).message);
      setState("idle");
      return;
    }
    setState("done");
  };

  const n = nightsBetween(f.checkIn, f.checkOut);

  return (
    <section className="book wrap" id="booking" aria-label="Booking enquiry">
      <div className="bk">
        {state === "done" ? (
          <div className="ready" role="status">
            <Tick />
            <div style={{ flex: 1, minWidth: 230 }}>
              <h3>Your enquiry is ready</h3>
              <p style={{ margin: "4px 0 0", color: "var(--mu)", fontSize: 14.5 }}>
                {fmt(f.checkIn)} → {fmt(f.checkOut)} · {n} night{n > 1 ? "s" : ""} · {f.adults} adult{f.adults > 1 ? "s" : ""}
                {f.children ? `, ${f.children} child${f.children > 1 ? "ren" : ""}` : ""} · {f.accommodation}
                <br />Saved to your account{user ? `, ${user.name.split(" ")[0]}` : ""}. Our hosts will reply with availability and rates — for a faster reply, also send it on WhatsApp. This is an enquiry, not a confirmed reservation.
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a className="btn gold" href={buildWhatsAppUrl(whatsapp, f)} target="_blank" rel="noopener noreferrer">Send on WhatsApp <Arrow /></a>
              <Link className="btn line" href="/account">My Bookings</Link>
              <button type="button" className="btn line" onClick={() => setState("idle")}>Edit</button>
            </div>
            {bookingId && <div style={{ flexBasis: "100%" }}><PayBox bookingId={bookingId} whatsapp={whatsapp} /></div>}
          </div>
        ) : (
          <>
            <div className="bkh"><h2>{t("planT")}</h2><p>{t("planP")}</p></div>
            <form className="bkg" onSubmit={submit} noValidate>
              <div className="s2">
                <label htmlFor="ci">{t("ci")}</label>
                <div className="fw"><CalendarDays /><input className="fld" type="date" id="ci" min={today} value={f.checkIn} onChange={(e) => set("checkIn", e.target.value)} aria-invalid={!!err.checkIn} aria-describedby="eci" /></div>
                <div className="err" id="eci">{err.checkIn}</div>
              </div>
              <div className="s2">
                <label htmlFor="co">{t("co")}</label>
                <div className="fw"><CalendarDays /><input className="fld" type="date" id="co" min={f.checkIn ? addDaysISO(f.checkIn, 1) : today && addDaysISO(today, 1)} value={f.checkOut} onChange={(e) => set("checkOut", e.target.value)} aria-invalid={!!err.checkOut} aria-describedby="eco" /></div>
                <div className="err" id="eco">{err.checkOut}</div>
              </div>
              <div>
                <label htmlFor="ad">{t("adults")}</label>
                <div className="fw"><User /><select className="fld" id="ad" value={f.adults} onChange={(e) => set("adults", Number(e.target.value))}>{Array.from({ length: 12 }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}</select></div>
              </div>
              <div>
                <label htmlFor="chd">{t("children")}</label>
                <div className="fw"><Users /><select className="fld" id="chd" value={f.children} onChange={(e) => set("children", Number(e.target.value))}>{Array.from({ length: 9 }, (_, k) => <option key={k} value={k}>{k}</option>)}</select></div>
              </div>
              <div className="s2">
                <label htmlFor="rm">{t("accom")}</label>
                <div className="fw"><BedDouble /><select className="fld" id="rm" value={f.accommodation} onChange={(e) => set("accommodation", e.target.value)}><option value="No preference">{t("nopref")}</option>{rooms.map((r) => <option key={r}>{r}</option>)}</select></div>
              </div>
              {user && <IdProof ref={idRef} name={user.name} />}
              <button className="btn dark s2 mag" type="submit" disabled={state === "loading"}>{state === "loading" ? "Preparing…" : <>{t("sendBk")} <Arrow /></>}</button>
            </form>
            <p style={{ margin: "14px 0 0", fontSize: 13, color: "var(--mu)", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              {ready && !user ? (<><Lock size={14} /> Login required to send a booking — <button type="button" className="ulink" style={{ border: 0, background: "none", cursor: "pointer", fontSize: 13 }} onClick={goLogin}>log in / sign up</button></>) : user ? <>Booking as <b style={{ color: "var(--ink)" }}>{user.name}</b> · {user.phone}</> : null}
            </p>
            {apiError && <p role="alert" style={{ margin: "10px 0 0", color: "#a3261c", fontSize: 13.5 }}>{apiError}</p>}
          </>
        )}
      </div>
    </section>
  );
}
