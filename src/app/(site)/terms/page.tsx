import type { Metadata } from "next";
import LegalPage from "@/components/ui/LegalPage";
export const metadata: Metadata = { title: "Terms & Conditions", alternates: { canonical: "/terms" } };
export default function Page() {
  return (
    <LegalPage title="Terms & Conditions" updated="To be confirmed" sections={[
      { h: "Enquiries are not reservations", p: "Submitting a form or WhatsApp message on this website is an enquiry only. A stay is confirmed only when SS Residency Holiday Homes confirms it directly with you." },
      { h: "Website content", p: "Images marked as representative are illustrative. Room details, amenities and pricing are confirmed at the time of booking." },
      { h: "Guest conduct", p: "House rules, check-in/check-out times and identification requirements will be shared on confirmation. [Owner to specify]" },
      { h: "Liability", p: "[Owner to specify with legal advice.]" },
    ]} />
  );
}
