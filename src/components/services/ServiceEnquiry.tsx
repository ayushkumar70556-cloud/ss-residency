"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AlertCircle, CalendarDays, Lock, User, Sparkles } from "lucide-react";
import Arrow from "../ui/Arrow";
import { Tick } from "../home/BookingWidget";
import { buildWhatsAppUrl, todayISO } from "@/lib/whatsapp";
import { useAccount, saveDraft, takeDraft } from "../account/AccountProvider";
type Svc = { slug: string; title: string; dateLabel: string; peopleLabel: string };

const empty = { service: "", fullName: "", email: "", phone: "", checkIn: "", guests: 2, message: "", company: "" };
type F = typeof empty;
type K = keyof F;
const DRAFT = "ssr_enquiry_service";

/** Pick a service from anywhere on the page: window.dispatchEvent(new CustomEvent("ssr:service", { detail: slug })) */
export const chooseService = (slug: string) => {
  window.dispatchEvent(new CustomEvent("ssr:service", { detail: slug }));
  document.getElementById("service-enquiry")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function ServiceEnquiry({ whatsapp, initial, services: SERVICES }: { whatsapp: string; initial?: string; services: Svc[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, ready } = useAccount();
  const [today, setToday] = useState("");
  const [f, setF] = useState<F>({ ...empty, service: initial && SERVICES.some((s) => s.slug === initial) ? initial : SERVICES[0]?.slug || "" });
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [wa, setWa] = useState("");

  useEffect(() => {
    setToday(todayISO());
    const d = takeDraft<F>(DRAFT);
    if (d) setF((p) => ({ ...p, ...d }));
    const pick = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (!SERVICES.some((s) => s.slug === slug)) return;
      const note = sessionStorage.getItem("ssr_service_note") || "";
      sessionStorage.removeItem("ssr_service_note");
      setF((p) => ({ ...p, service: slug, message: note ? `${note}. ${p.message}`.trim() : p.message }));
      setState("idle");
    };
    const fromHash = window.location.hash.slice(1);
    if (SERVICES.some((s) => s.slug === fromHash)) setF((p) => ({ ...p, service: fromHash }));
    window.addEventListener("ssr:service", pick);
    return () => window.removeEventListener("ssr:service", pick);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (user) setF((p) => ({ ...p, fullName: p.fullName || user.name, email: p.email || user.email, phone: p.phone || user.phone }));
  }, [user]);

  const svc = SERVICES.find((s) => s.slug === f.service) || SERVICES[0];
  const set = (k: K, v: string | number) => { setF((p) => ({ ...p, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const goLogin = () => { saveDraft(f, DRAFT); router.push(`/login?reason=booking&next=${encodeURIComponent((pathname || "/") + "#service-enquiry")}`); };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e: Partial<Record<K, string>> = {};
    if (f.fullName.trim().length < 2) e.fullName = "Please enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address";
    if (!/^[+\d][\d\s-]{7,18}$/.test(f.phone.trim())) e.phone = "Enter a valid phone number";
    if (f.checkIn && today && f.checkIn < today) e.checkIn = "Date cannot be in the past";
    setErrors(e);
    if (Object.keys(e).length) return;
    if (!user) return goLogin();
    setState("loading");
    const payload = { ...f, source: "service" as const };
    setWa(buildWhatsAppUrl(whatsapp, { ...payload, service: svc.title }));
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.status === 401 && data.loginRequired) { setState("idle"); return goLogin(); }
      if (!res.ok) {
        if (data.issues) setErrors(Object.fromEntries(Object.entries(data.issues).map(([k, v]) => [k, (v as string[])[0]])));
        throw new Error(data.error || "Something went wrong");
      }
      setMsg(`Your request for ${svc.title} has been received. Our hosts will contact you with the details and charges.`);
      setState("success");
      setF((p) => ({ ...p, checkIn: "", message: "" }));
    } catch (err) {
      setMsg((err as Error).message + ". You can still reach us instantly on WhatsApp.");
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <div className="cform" role="status" style={{ display: "block" }}>
        <Tick />
        <h3 style={{ marginTop: 14 }}>Request sent</h3>
        <p style={{ color: "var(--mu)" }}>{msg}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <a className="btn gold" href={wa} target="_blank" rel="noopener noreferrer">Continue on WhatsApp <Arrow /></a>
          <button className="btn line" type="button" onClick={() => setState("idle")}>Ask for another service</button>
        </div>
      </div>
    );
  }

  const err = (k: K) => errors[k] && <div className="err" role="alert">{errors[k]}</div>;
  return (
    <form className="cform" onSubmit={submit} noValidate>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" hidden value={f.company} onChange={(e) => set("company", e.target.value)} aria-hidden />
      <h3 className="full">Request a service</h3>
      <div className="full">
        <label htmlFor="svc-service">Service <span className="req">*</span></label>
        <div className="fw"><Sparkles /><select id="svc-service" className="fld" value={f.service} onChange={(e) => set("service", e.target.value)}>
          {SERVICES.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
        </select></div>
      </div>
      <div><label htmlFor="svc-name">Full Name <span className="req">*</span></label><input id="svc-name" className="fld" autoComplete="name" placeholder="Enter your name" value={f.fullName} onChange={(e) => set("fullName", e.target.value)} aria-invalid={!!errors.fullName} />{err("fullName")}</div>
      <div><label htmlFor="svc-email">Email <span className="req">*</span></label><input id="svc-email" className="fld" type="email" autoComplete="email" placeholder="Enter your email" value={f.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} />{err("email")}</div>
      <div className="full"><label htmlFor="svc-phone">Phone / WhatsApp <span className="req">*</span></label><input id="svc-phone" className="fld" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" value={f.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} />{err("phone")}</div>
      <div><label htmlFor="svc-date">{svc.dateLabel}</label><div className="fw"><CalendarDays /><input id="svc-date" className="fld" type="date" min={today} value={f.checkIn} onChange={(e) => set("checkIn", e.target.value)} /></div>{err("checkIn")}</div>
      <div><label htmlFor="svc-people">{svc.peopleLabel}</label><div className="fw"><User /><select id="svc-people" className="fld" value={f.guests} onChange={(e) => set("guests", Number(e.target.value))}>{[...Array.from({ length: 30 }, (_, i) => i + 1), 40, 50, 75, 100, 150, 200].map((n) => <option key={n} value={n}>{n}</option>)}</select></div></div>
      <div className="full"><label htmlFor="svc-msg">Details</label><textarea id="svc-msg" className="fld" maxLength={2000} placeholder={svc.slug === "airport-transfer" ? "Airport, flight number and arrival time…" : svc.slug === "ticket-booking" ? "From, to, and train / bus / flight…" : svc.slug === "visa-services" ? "Which country, type of visa…" : "Tell us what you have in mind…"} value={f.message} onChange={(e) => set("message", e.target.value)} /></div>
      {state === "error" && (
        <div className="full" role="alert" style={{ display: "flex", gap: 10, border: "1px solid #f1c7c2", background: "#fdf1ef", color: "#8a2219", padding: 14, borderRadius: 10, fontSize: 14 }}>
          <AlertCircle size={18} style={{ flex: "none", marginTop: 2 }} /><span>{msg} {wa && <a href={wa} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, textDecoration: "underline" }}>Open WhatsApp</a>}</span>
        </div>
      )}
      <div className="full">
        <button className="btn dark mag" type="submit" disabled={state === "loading"} style={{ width: "100%" }}>{state === "loading" ? "Sending…" : <>Send request <Arrow /></>}</button>
        <p style={{ fontSize: 12.5, color: "var(--mu)", margin: "10px 0 0", textAlign: "center", display: "flex", gap: 6, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
          {ready && !user ? <><Lock size={13} /> Please log in to send a request — you&apos;ll come right back here.</> : "Charges depend on your plan — our hosts will share the details with you."}
        </p>
      </div>
    </form>
  );
}
