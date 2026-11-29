"use client";
import { useCallback, useEffect, useState } from "react";

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><h1 className="font-sans text-2xl font-bold text-charcoal sm:text-3xl">{title}</h1>{sub && <p className="mt-1 text-sm text-charcoal-500">{sub}</p>}</div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-charcoal/5 bg-[#FBF8F1] p-5 shadow-sm md:p-6 ${className}`}>{children}</div>;
}

export function Toast({ msg, type = "ok", onClose }: { msg: string; type?: "ok" | "err"; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t);   // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msg]);
  if (!msg) return null;
  return <div role="status" className={`fixed bottom-6 right-6 z-[60] px-5 py-3 text-sm text-white shadow-card ${type === "ok" ? "bg-forest" : "bg-red-700"}`}>{msg}</div>;
}

/** Minimal data hook for admin lists. */
export function useAdminList<T>(url: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.status === 401) { window.location.href = "/login?next=/admin"; return; }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setItems(data.items);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [url]);
  useEffect(() => { load(); }, [load]);
  return { items, setItems, loading, error, reload: load };
}

export async function api(url: string, method: string, body?: unknown) {
  const isForm = body instanceof FormData;
  const res = await fetch(url, { method, headers: isForm || !body ? undefined : { "Content-Type": "application/json" }, body: isForm ? body : body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const issues = data.issues ? ": " + Object.entries(data.issues).map(([k, v]) => `${k} — ${(v as string[])[0]}`).join(", ") : "";
    throw new Error((data.error || "Request failed") + issues);
  }
  return data;
}

export const Loading = () => <p className="py-10 text-center text-sm text-charcoal-500">Loading…</p>;
export const ErrorBox = ({ msg }: { msg: string }) => (msg ? <p className="mb-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{msg}</p> : null);
