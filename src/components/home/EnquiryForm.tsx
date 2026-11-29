"use client";
import { useEffect, useState } from "react";
import { AlertCircle, CalendarDays, User } from "lucide-react";
import Arrow from "../ui/Arrow";
import { Tick } from "./BookingWidget";
import { buildWhatsAppUrl, todayISO, addDaysISO } from "@/lib/whatsapp";
import { useLang } from "../i18n/LangProvider";
import { useRouter, usePathname } from "next/navigation";
import { Lock } from "lucide-react";
import { useAccount, saveDraft, takeDraft } from "../account/AccountProvider";
import IdProof, { type IdProofHandle } from "../account/IdProof";
import { useRef } from "react";

type Props = { whatsapp: string; source?: "contact-form" | "room-page"; accommodation?: string; compact?: boolean };
const empty = { fullName: "", email: "", phone: "", checkIn: "", checkOut: "", guests: 2, message: "", company: "" };
type K = keyof typeof empty;

/** Contact / room enquiry form: client validation → POST /api/enquiries → WhatsApp hand-off. */
export default function EnquiryForm({ whatsapp, source = "contact-form", accommodation, compact }: Props) {
  const { t } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const { user, ready } = useAccount();
  const draftKey = `ssr_enquiry_${source}`;
  const [today, setToday] = useState("");
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [wa, setWa] = useState("");
  const [name, setName] = useState("");
  const idRef = useRef<IdProofHandle>(null);
  const needsId = source === "room-page";
  useEffect(() => {
    setToday(todayISO());
    const draft = takeDraft<typeof empty>(draftKey);
    if (draft) setF((p) => ({ ...p, ...draft }));
  }, [draftKey]);
  // Pre-fill contact details from the guest's account
  useEffect(() => {
    if (user) setF((p) => ({ ...p, fullName: p.fullName || user.name, email: p.email || user.email, phone: p.phone || user.phone }));
  }, [user]);
  const goLogin = () => {
    saveDraft(f, draftKey);
    const anchor = source === "room-page" ? "#enquire" : "#contact";
    router.push(`/login?reason=booking&next=${encodeURIComponent((pathname || "/") + anchor)}`);
  };

  const set = (k: K, v: string | number) => {
    setF((p) => {
      const n = { ...p, [k]: v };
      if (k === "checkIn" && n.checkOut && n.checkOut <= String(v)) n.checkOut = "";
      return n;
    });
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<K, string>> = {};
    if (f.fullName.trim().length < 2) e.fullName = "Please enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address";
    if (!/^[+\d][\d\s-]{7,18}$/.test(f.phone.trim())) e.phone = "Enter a valid phone number";
    if (!f.checkIn) e.checkIn = "Please select a check-in date";
    else if (f.checkIn < today) e.checkIn = "Check-in cannot be in the past";
    if (!f.checkOut) e.checkOut = "Please select a check-out date";
    else if (f.checkOut <= f.checkIn) e.checkOut = "Check-out must be after check-in";
    setErrors(e);
    if (Object.keys(e).length) document.getElementById(`${source}-${Object.keys(e)[0]}`)?.focus();
    return !Object.keys(e).length;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    if (!user) { goLogin(); return; }
    let guestRecord = "";
    if (needsId) { try { guestRecord = (await idRef.current?.ensure()) || ""; } catch { return; } }
    setState("loading");
    const payload = { ...f, source, accommodation, ...(guestRecord ? { guestRecord } : {}) };
    setWa(buildWhatsAppUrl(whatsapp, payload));
    setName(f.fullName.trim());
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.status === 401 && data.loginRequired) { setState("idle"); goLogin(); return; }
      if (!res.ok) {
        if (data.issues) setErrors(Object.fromEntries(Object.entries(data.issues).map(([k, v]) => [k, (v as string[])[0]])));
        throw new Error(data.error || "Something went wrong");
      }
      setMsg(data.stored ? "Your enquiry has been received — our hosts will get back to you shortly. For a faster reply, you can also send it on WhatsApp." : "Your enquiry is ready. Send it on WhatsApp so our hosts receive it instantly.");
      setState("success");
      setF(empty);
    } catch (e) {
      setMsg((e as Error).message + ". You can still reach us instantly on WhatsApp.");
      setState("error");
    }
  };

  if (state === "success") {
    return (
      <div className="cform" role="status" style={{ display: "block" }}>
        <Tick />
        <h3 style={{ marginTop: 14 }}>Thank you{name ? `, ${name}` : ""}</h3>
        <p style={{ color: "var(--mu)" }}>{msg}</p>
        <p style={{ fontSize: 12.5, color: "var(--mu)" }}>This is an enquiry — your stay is confirmed once our team replies.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <a className="btn gold" href={wa} target="_blank" rel="noopener noreferrer">Continue on WhatsApp <Arrow /></a>
          <button className="btn line" type="button" onClick={() => setState("idle")}>New enquiry</button>
        </div>
      </div>
    );
  }

  const id = (k: string) => `${source}-${k}`;
  const a = (k: K) => ({ id: id(k), "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? id(k) + "-err" : undefined });
  const E = ({ k }: { k: K }) => <div className="err" id={id(k) + "-err"} role="alert">{errors[k]}</div>;
  const full = compact ? undefined : "full";

  return (
    <form className="cform" onSubmit={submit} noValidate style={compact ? { gridTemplateColumns: "minmax(0,1fr)", boxShadow: "none", padding: 0, background: "transparent" } : undefined}>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" hidden value={f.company} onChange={(e) => set("company", e.target.value)} aria-hidden />
      {!compact && <h3 className="full">{t("formT")}</h3>}
      <div><label htmlFor={id("fullName")}>{t("name")} <span className="req">*</span></label><input className="fld" autoComplete="name" placeholder="Enter your name" value={f.fullName} onChange={(e) => set("fullName", e.target.value)} {...a("fullName")} />{E({ k: "fullName" })}</div>
      <div><label htmlFor={id("email")}>{t("email")} <span className="req">*</span></label><input className="fld" type="email" autoComplete="email" placeholder="Enter your email" value={f.email} onChange={(e) => set("email", e.target.value)} {...a("email")} />{E({ k: "email" })}</div>
      <div className={full}><label htmlFor={id("phone")}>{t("phone")} <span className="req">*</span></label><input className="fld" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91" value={f.phone} onChange={(e) => set("phone", e.target.value)} {...a("phone")} />{E({ k: "phone" })}</div>
      <div><label htmlFor={id("checkIn")}>{t("ciD")}</label><div className="fw"><CalendarDays /><input className="fld" type="date" min={today} value={f.checkIn} onChange={(e) => set("checkIn", e.target.value)} {...a("checkIn")} /></div>{E({ k: "checkIn" })}</div>
      <div><label htmlFor={id("checkOut")}>{t("coD")}</label><div className="fw"><CalendarDays /><input className="fld" type="date" min={f.checkIn ? addDaysISO(f.checkIn, 1) : today && addDaysISO(today, 1)} value={f.checkOut} onChange={(e) => set("checkOut", e.target.value)} {...a("checkOut")} /></div>{E({ k: "checkOut" })}</div>
      <div className={full}><label htmlFor={id("guests")}>{t("guests")}</label><div className="fw"><User /><select className="fld" value={f.guests} onChange={(e) => set("guests", Number(e.target.value))} {...a("guests")}>{Array.from({ length: 20 }, (_, i) => <option key={i} value={i + 1}>{i + 1} Guest{i ? "s" : ""}</option>)}</select></div></div>
      <div className={full}><label htmlFor={id("message")}>{t("msg")}</label><textarea className="fld" maxLength={2000} placeholder="Tell us about your stay or any special request…" value={f.message} onChange={(e) => set("message", e.target.value)} id={id("message")} /></div>
      {needsId && user && <IdProof ref={idRef} name={user.name} />}
      {state === "error" && (
        <div className={full} role="alert" style={{ display: "flex", gap: 10, border: "1px solid #f1c7c2", background: "#fdf1ef", color: "#8a2219", padding: 14, borderRadius: 10, fontSize: 14 }}>
          <AlertCircle size={18} style={{ flex: "none", marginTop: 2 }} />
          <span>{msg} <a href={wa} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, textDecoration: "underline" }}>Open WhatsApp</a></span>
        </div>
      )}
      <div className={full}>
        <button className="btn dark mag" type="submit" disabled={state === "loading"} style={{ width: "100%" }}>{state === "loading" ? "Sending…" : <>{t("sendEnq")} <Arrow /></>}</button>
        <p style={{ fontSize: 12.5, color: "var(--mu)", margin: "10px 0 0", textAlign: "center", display: "flex", gap: 6, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
          {ready && !user ? <><Lock size={13} /> Login required to send a booking enquiry — you&apos;ll come right back here.</> : "We reply personally · Your details are only used to respond to your enquiry"}
        </p>
      </div>
    </form>
  );
}
