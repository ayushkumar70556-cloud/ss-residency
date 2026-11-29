import type { Metadata } from "next";
import LegalPage from "@/components/ui/LegalPage";
export const metadata: Metadata = { title: "Booking & Cancellation Policy", alternates: { canonical: "/booking-policy" } };
export default function Page() {
  return (
    <LegalPage title="Booking & Cancellation Policy" updated="To be confirmed" sections={[
      { h: "How booking works", p: "1. Send an enquiry with your dates.\n2. Our team replies with availability and pricing.\n3. Your stay is confirmed once we confirm it directly with you." },
      { h: "Advance & payment", p: "[Owner to specify advance amount, accepted payment methods and timelines.]" },
      { h: "Cancellation", p: "[Owner to specify the cancellation window and any refund terms.]" },
      { h: "Changes to your stay", p: "Date changes are subject to availability. Please contact us as early as possible." },
    ]} />
  );
}
