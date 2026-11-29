import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/account/LoginForm";

export const metadata: Metadata = { title: "Login", description: "Log in or create an account to book your stay at SS Residency Holiday Homes.", robots: { index: false } };

export default function LoginPage() {
  return (
    <section className="band" style={{ minHeight: "80svh", display: "grid", placeItems: "center", background: "var(--ivd)" }}>
      <div className="wrap" style={{ maxWidth: 520, width: "100%" }}>
        <Suspense><LoginForm /></Suspense>
      </div>
    </section>
  );
}
