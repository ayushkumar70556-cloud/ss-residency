import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import Logo from "../ui/Logo";
import { SITE } from "@/config/site";
import { LANDINGS } from "@/config/landing";

type Contact = { phone: string; whatsapp: string; email: string; addressLine: string; social: { instagram?: string; facebook?: string; youtube?: string } };

const QUICK = [
  { label: "Home", href: "/" }, { label: "Tour Packages", href: "/tour-packages" },
  { label: "About Us", href: "/about" }, { label: "Gallery", href: "/gallery" },
  { label: "Services", href: "/services" }, { label: "Contact", href: "/contact" },
  { label: "Our Stays", href: "/accommodation" }, { label: "Explore Kerala", href: "/explore-kerala" },
];

export default function Footer({ contact }: { contact: Contact; rooms?: { name: string; slug: string }[] }) {
  const socials = [
    { href: contact.social.facebook, label: "Facebook", Icon: Facebook },
    { href: contact.social.instagram, label: "Instagram", Icon: Instagram },
    { href: contact.social.youtube, label: "YouTube", Icon: Youtube },
  ].filter((s) => s.href);
  return (
    <footer className="v2">
      <Image className="wm" src="/images/logo-512.webp" alt="" width={440} height={440} />
      <div className="wrap">
        <div className="fg2">
          <div>
            <Logo />
            <p style={{ fontSize: 14.5, color: "rgba(248,244,233,.72)", maxWidth: 300, margin: "18px 0 0" }}>Stay, travel, celebrate and explore Kerala — a homely stay in Kadapra, Thiruvalla.</p>
          </div>
          <div><h4>Quick Links</h4><ul className="ql">{QUICK.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul></div>
          <div>
            <h4>Contact Info</h4>
            <ul className="ci">
              <li><Phone size={16} /><a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a></li>
              <li><Mail size={16} /><a href={`mailto:${contact.email}`} style={{ overflowWrap: "anywhere" }}>{contact.email}</a></li>
              <li><MapPin size={16} /><span>{contact.addressLine}</span></li>
            </ul>
          </div>
          <div>
            <h4>Follow Us</h4>
            {socials.length ? (
              <div className="soc">{socials.map(({ href, label, Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon size={18} strokeWidth={1.6} /></a>)}</div>
            ) : (
              <a className="btn gold" style={{ minHeight: 42, borderRadius: 999, padding: "0 18px", fontSize: 13 }} href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            )}
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(248,244,233,.1)", padding: "14px 0", display: "flex", flexWrap: "wrap", gap: "6px 20px", fontSize: 12.5, color: "rgba(248,244,233,.55)" }}>
          {LANDINGS.map((l) => <Link key={l.slug} href={`/stay/${l.slug}`}>{l.title}</Link>)}
        </div>
        <div className="fb2">
          <span>© {new Date().getFullYear()} {SITE.name}. All Rights Reserved. · Developed by <b style={{ color: "#DCC59A" }}>{SITE.developer}</b></span>
          <span><Link href="/privacy-policy">Privacy Policy</Link> | <Link href="/terms">Terms &amp; Conditions</Link> | <Link href="/booking-policy">Booking Policy</Link></span>
        </div>
      </div>
    </footer>
  );
}
