"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAccount } from "./AccountProvider";
import { useLang } from "../i18n/LangProvider";

type Mode = "login" | "signup";

/** Single login for the whole website: guests book with it; the owner's email opens the admin dashboard. */
export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, isAdmin, ready } = useAccount();
  const { t } = useLang();
  const next = params.get("next") || "";
  const forBooking = params.get("reason") === "booking";
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "login");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);

  // Already signed in? Go where they were heading.
  useEffect(() => {
    if (!ready || busy) return;
    if (isAdmin) router.replace(next.startsWith("/admin") ? next : "/admin");
    else if (user) router.replace(next && !next.startsWith("/admin") && !next.startsWith("/login") ? next : "/account");
  }, [ready, user, isAdmin, next, router, busy]);

  const set = (k: "name" | "email" | "phone" | "password", v: string) => { setF((p) => ({ ...p, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (mode === "signup" && f.name.trim().length < 2) er.name = "Please enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) er.email = "Enter a valid email";
    if (mode === "signup" && !/^[+\d][\d\s-]{7,18}$/.test(f.phone.trim())) er.phone = "Enter a valid phone number";
    if (f.password.length < (mode === "signup" ? 8 : 1)) er.password = mode === "signup" ? "At least 8 characters" : "Enter your password";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true); setMsg("");
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const res = await fetch(`/api/account/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "signup" ? f : { email: f.email, password: f.password }),
        signal: ctrl.signal,
        cache: "no-store",
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (d.issues) setErrors(Object.fromEntries(Object.entries(d.issues).map(([k, v]) => [k, (v as string[])[0]])));
        throw new Error(d.error || "Something went wrong. Please try again.");
      }
      setDone(true);
      const target = d.role === "admin" ? (next.startsWith("/admin") ? next : "/admin") : next && !next.startsWith("/admin") && !next.startsWith("/login") ? next : "/account";
      // A full page load picks up the new login cookie everywhere at once (no half-updated screens).
      window.location.assign(target);
    } catch (err) {
      const e2 = err as Error;
      setMsg(e2.name === "AbortError" ? "The server is taking too long. Please check your internet and try again." : e2.message);
      setBusy(false);
    } finally {
      clearTimeout(timer);
    }
  };

  const F = (k: "name" | "email" | "phone" | "password", label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`acc-${k}`}>{label}</label>
      <input id={`acc-${k}`} className="fld" value={f[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <div className="err" role="alert">{errors[k]}</div>}
    </div>
  );

  return (
    <div className="cform rv vis" style={{ display: "block" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <Image src="/images/logo-192.webp" alt="SS Residency" width={64} height={64} style={{ borderRadius: "50%", margin: "0 auto" }} />
        <h1 style={{ fontSize: 34, color: "var(--ink)", marginTop: 14 }}>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p style={{ color: "var(--mu)", margin: "6px 0 0", fontSize: 14.5 }}>
          {forBooking ? "Please log in to send your booking enquiry — your dates are saved." : mode === "login" ? "Log in to book your stay and track your enquiries." : "It takes 30 seconds — then you can book your stay."}
        </p>
      </div>

      <div role="tablist" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, background: "var(--ivd)", padding: 5, borderRadius: 30, marginBottom: 22 }}>
        {(["login", "signup"] as Mode[]).map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => { setMode(m); setMsg(""); setErrors({}); }}
            style={{ minHeight: 42, borderRadius: 30, border: 0, cursor: "pointer", fontWeight: 700, fontSize: 14, background: mode === m ? "var(--f)" : "transparent", color: mode === m ? "#F8F4E9" : "var(--ink)", transition: ".3s" }}>
            {m === "login" ? t("login") : "Sign up"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate style={{ display: "grid", gap: 16 }}>
        {mode === "signup" && F("name", "Full name", { autoComplete: "name", placeholder: "Your name" })}
        {F("email", "Email (Gmail or any email)", { type: "email", autoComplete: "email", placeholder: "you@gmail.com" })}
        {mode === "signup" && F("phone", "Phone / WhatsApp", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "+91" })}
        <div>
          <label htmlFor="acc-password">Password</label>
          <div style={{ position: "relative" }}>
            <input id="acc-password" className="fld" type={show ? "text" : "password"} value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} aria-invalid={!!errors.password} style={{ paddingRight: 48 }} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} style={{ position: "absolute", right: 4, top: 4, width: 42, height: 42, border: 0, background: "none", cursor: "pointer", color: "var(--mu)" }}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <div className="err" role="alert">{errors.password}</div>}
        </div>
        {msg && <p role="alert" style={{ margin: 0, padding: "10px 14px", borderRadius: 10, background: "#fdf1ef", color: "#8a2219", fontSize: 14 }}>{msg}</p>}
        <button className="btn dark" type="submit" disabled={busy} style={{ width: "100%" }}>
          {busy && <Loader2 size={16} className="spin" />} {done ? "Signing you in…" : busy ? "Please wait…" : mode === "login" ? t("login") : "Create account"}
        </button>
      </form>

      <p style={{ textAlign: "center", fontSize: 13.5, color: "var(--mu)", marginTop: 18 }}>
        {mode === "login" ? <>New here? <button type="button" className="ulink" style={{ border: 0, background: "none", cursor: "pointer" }} onClick={() => setMode("signup")}>Create an account</button></> : <>Already have an account? <button type="button" className="ulink" style={{ border: 0, background: "none", cursor: "pointer" }} onClick={() => setMode("login")}>Log in</button></>}
      </p>
      <p style={{ textAlign: "center", fontSize: 12.5, color: "var(--mu)", margin: "8px 0 0" }}>Forgot your password? Message us on WhatsApp and we&apos;ll help. · <Link href="/" className="ulink">Back to website</Link></p>
    </div>
  );
}
