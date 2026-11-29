import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) return redirect("/login?next=/admin");
  return <AdminShell email={session.email} dbReady={hasDb}>{children}</AdminShell>;
}
