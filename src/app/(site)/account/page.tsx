import type { Metadata } from "next";
import MyBookings from "@/components/account/MyBookings";

export const metadata: Metadata = { title: "My Bookings", robots: { index: false } };

export default function AccountPage() {
  return (
    <section className="band" style={{ minHeight: "80svh", background: "var(--ivd)" }}>
      <div className="wrap" style={{ maxWidth: 900 }}>
        <MyBookings />
      </div>
    </section>
  );
}
