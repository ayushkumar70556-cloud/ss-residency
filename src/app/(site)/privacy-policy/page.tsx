import type { Metadata } from "next";
import LegalPage from "@/components/ui/LegalPage";
export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy-policy" } };
export default function Page() {
  return (
    <LegalPage title="Privacy Policy" updated="To be confirmed" sections={[
      { h: "Information we collect", p: "When you submit an enquiry we collect the details you provide: name, email, phone number, stay dates, number of guests and your message." },
      { h: "How we use it", p: "We use your details only to respond to your enquiry, discuss your stay and provide guest services. We do not sell your personal information." },
      { h: "WhatsApp", p: "If you choose to contact us via WhatsApp, your message is handled under WhatsApp's own privacy policy." },
      { h: "Retention", p: "Enquiry records are kept only as long as needed for guest communication and legal obligations, after which they are deleted." },
      { h: "Your rights", p: "You may request access to, correction of, or deletion of your data by contacting us using the details on our Contact page." },
    ]} />
  );
}
