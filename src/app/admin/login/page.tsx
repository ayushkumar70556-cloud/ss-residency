"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import { Monogram } from "@/components/ui/Logo";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) return setError(data.error || "Login failed");
    const next = params.get("next");
    router.replace(next && next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="w-full max-w-sm bg-white p-8 shadow-card">
      <div className="mb-8 flex flex-col items-center text-center">
        <Monogram priority className="h-20 w-20" />
        <h1 className="mt-4 text-3xl text-forest">Owner Login</h1>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-charcoal-500">SS Residency</p>
      </div>
      <label className="label" htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="username" className="field mb-4" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label className="label" htmlFor="password">Password</label>
      <input id="password" type="password" autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
      <button className="btn-forest mt-6 w-full" disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} Sign in</button>
          <p className="mt-6 text-center text-sm"><Link href="/" className="text-forest underline underline-offset-4">← Back to website</Link></p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="admin-root flex min-h-screen items-center justify-center bg-forest p-4">
      <Suspense><LoginForm /></Suspense>
    </main>
  );
}
