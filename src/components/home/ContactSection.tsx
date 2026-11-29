import { Mail, MapPin, Phone } from "lucide-react";
import Arrow from "../ui/Arrow";
import EnquiryForm from "./EnquiryForm";
import type { SiteSettings } from "@/lib/data";
import { SITE } from "@/config/site";
import { Split, Tr } from "../i18n/LangProvider";

export default function ContactSection({ s }: { s: SiteSettings }) {
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.addressLine)}`;
  return (
    <section className="band" id="contact">
      <div className="wrap ct">
        <div className="cl rv">
          <div className="eye"><Tr k="ctEye">GET IN TOUCH</Tr></div>
          <h2 className="h2"><Split k="ctH" text="Send an Enquiry" /></h2>
          <p className="lede"><Tr k="ctP">Have a question or want to plan your stay? Send us a message and we&apos;ll get back to you personally.</Tr></p>
          <ul>
            <li><span><i><MapPin /></i><span><small><Tr k="addr">Address</Tr></small><b>{s.addressLine}</b></span></span></li>
            <li><a href={`tel:${s.phone}`}><i><Phone /></i><span><small><Tr k="callUs">Call us</Tr></small><b>{s.phone}</b></span></a></li>
            <li><a href={`mailto:${s.email}`}><i><Mail /></i><span><small><Tr k="email">Email</Tr></small><b>{s.email}</b></span></a></li>
          </ul>
          <div className="mapc">
            <iframe title={`Map: ${SITE.name}`} src={s.mapEmbedUrl} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, filter: "grayscale(.25)" }} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            <a className="btn gold" href={mapsLink} target="_blank" rel="noopener noreferrer"><Tr k="maps">Open in Google Maps</Tr> <Arrow /></a>
          </div>
          {!SITE.mapVerified && <p className="fine" style={{ textAlign: "left", marginTop: 10 }}>Map shows the Kadapra area · exact location shared on enquiry.</p>}
        </div>
        <div className="rv" style={{ "--d": 1 } as React.CSSProperties}>
          <EnquiryForm whatsapp={s.whatsapp} />
        </div>
      </div>
    </section>
  );
}
