import { Monogram } from "@/components/ui/Logo";
import { SITE } from "@/config/site";

export const metadata = { title: "Offline", robots: { index: false } };

export default function Offline() {
  return (
    <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", background: "#12382B", color: "#F8F4E9", textAlign: "center", padding: 24 }}>
      <div>
        <Monogram className="h-24 w-24" />
        <h1 style={{ fontSize: 44, marginTop: 24 }}>You&apos;re offline</h1>
        <p style={{ opacity: 0.75, maxWidth: 420, margin: "12px auto 24px" }}>Reconnect to browse the site. You can still reach us directly:</p>
        <p><a href={`tel:${SITE.phone}`} style={{ color: "#C5A46D", fontWeight: 700 }}>{SITE.phone}</a></p>
        <p><a href={`mailto:${SITE.email}`} style={{ color: "#C5A46D" }}>{SITE.email}</a></p>
      </div>
    </main>
  );
}
