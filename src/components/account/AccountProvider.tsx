"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export type Guest = { name: string; email: string; phone: string };
type Ctx = { user: Guest | null; isAdmin: boolean; ready: boolean; refresh: () => Promise<void>; logout: () => Promise<void> };

const AccountCtx = createContext<Ctx>({ user: null, isAdmin: false, ready: false, refresh: async () => {}, logout: async () => {} });

/** Who is signed in (guest or owner) — shared by the header, booking forms and My Bookings. */
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<Guest | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const d = await fetch("/api/account/me", { cache: "no-store" }).then((r) => r.json());
      setUser(d.user || null);
      setIsAdmin(Boolean(d.isAdmin));
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/account/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setIsAdmin(false);
  }, []);

  useEffect(() => { refresh(); }, [pathname, refresh]);

  return <AccountCtx.Provider value={{ user, isAdmin, ready, refresh, logout }}>{children}</AccountCtx.Provider>;
}

export const useAccount = () => useContext(AccountCtx);

/** Save a half-filled booking before sending the guest to log in, and restore it afterwards. */
export const DRAFT_KEY = "ssr_booking_draft";
export function saveDraft(data: unknown, key = DRAFT_KEY) { try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {} }
export function takeDraft<T>(key = DRAFT_KEY): T | null {
  try {
    const v = sessionStorage.getItem(key);
    if (!v) return null;
    sessionStorage.removeItem(key);
    return JSON.parse(v) as T;
  } catch { return null; }
}
