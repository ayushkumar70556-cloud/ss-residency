"use client";
import { useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { Card, api } from "@/components/admin/ui";

export function ChangePassword() {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [conf, setConf] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (next.length < 8) return setMsg({ t: "New password must be at least 8 characters", ok: false });
    if (next !== conf) return setMsg({ t: "New passwords do not match", ok: false });
    setBusy(true);
    try {
      await api("/api/admin/password", "POST", { currentPassword: cur, newPassword: next });
      setCur(""); setNext(""); setConf("");
      setMsg({ t: "Password changed. Use the new password next time you log in.", ok: true });
    } catch (err) {
      setMsg({ t: (err as Error).message, ok: false });
    } finally { setBusy(false); }
  };
  const type = show ? "text" : "password";

  return (
    <Card className="xl:col-span-2">
      <h2 className="mb-1 flex items-center gap-2 text-2xl text-forest"><KeyRound className="h-5 w-5" /> Change owner password</h2>
      <p className="mb-4 text-sm text-charcoal-500">Minimum 8 characters. You stay logged in after changing it.</p>
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
        <div><label className="label">Current password</label><input className="field" type={type} autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} required /></div>
        <div><label className="label">New password</label><input className="field" type={type} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required /></div>
        <div><label className="label">Confirm new password</label><input className="field" type={type} autoComplete="new-password" value={conf} onChange={(e) => setConf(e.target.value)} required /></div>
        <div className="flex flex-wrap items-center gap-3 md:col-span-3">
          <button type="submit" disabled={busy} className="btn-forest">{busy ? "Saving…" : "Change password"}</button>
          <button type="button" onClick={() => setShow(!show)} className="flex items-center gap-1 text-sm text-charcoal-500">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {show ? "Hide" : "Show"}</button>
          {msg && <span className={`text-sm ${msg.ok ? "text-green-700" : "text-red-700"}`}>{msg.t}</span>}
        </div>
      </form>
    </Card>
  );
}
