import Link from "next/link";
import Image from "next/image";
import { Instagram, Facebook, Youtube } from "lucide-react";
import Logo from "../ui/Logo";
import { NAV_LINKS, SITE } from "@/config/site";
import { Tr } from "../i18n/LangProvider";
import { LANDINGS } from "@/config/landing";

const NAV_KEY: Record<string, string> = { "/": "home", "/about": "about", "/accommodation": "stays", "/gallery": "gallery", "/explore-kerala": "explore", "/contact": "contact" };

type Contact = { phone: string; whatsapp: string; email: string; addressLine: string; social: { instagram?: string; facebook?: string; youtube?: string } };

export default function Footer({ contact, rooms }: { contact: Contact; rooms: { name: string; slug: string }[] }) {
  const socials = [
    { href: contact.social.instagram, label: "Instagram", Icon: Instagram },
    { href: contact.social.facebook, label: "Facebook", Icon: Facebook },
    { href: contact.social.youtube, label: "YouTube", Icon: Youtube },
  ].filter((s) => s.href);
  return (
    <footer>
      <Image className="wm" src="/images/logo-512.webp" alt="" width={440} height={440} />
      <div className="wrap">
        <div className="fg">
          <div>
            <Logo />
            <p style={{ fontSize: 14.5, color: "rgba(248,244,233,.7)", maxWidth: 290, margin: "20px 0 0" }}><Tr k="footerAbout">A comfortable and homely stay in Kadapra, Thiruvalla, Kerala.</Tr></p>
            {socials.length > 0 && (
              <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                {socials.map(({ href, label, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} style={{ width: 42, height: 42, borderRadius: "50%", border: "1px solid rgba(248,244,233,.25)", display: "grid", placeItems: "center" }}>
                    <Icon size={17} strokeWidth={1.5} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div><h4><Tr k="quick">Quick Links</Tr></h4><ul>{NAV_LINKS.map((l) => <li key={l.href}><Link href={l.href}><Tr k={NAV_KEY[l.href]}>{l.label}</Tr></Link></li>)}</ul></div>
          <div><h4><Tr k="ourStays">Our Stays</Tr></h4><ul>{rooms.map((r) => <li key={r.slug}><Link href={`/accommodation/${r.slug}`}>{r.name}</Link></li>)}<li><Link href="/#booking">Booking Enquiry</Link></li></ul></div>
          <div><h4><Tr k="touch">Get in Touch</Tr></h4><ul><li>{contact.addressLine}</li><li><a href={`tel:${contact.phone}`}>{contact.phone}</a></li><li><a href={`mailto:${contact.email}`} style={{ overflowWrap: "anywhere" }}>{contact.email}</a></li></ul></div>
        </div>
        <div style={{ borderTop: "1px solid rgba(248,244,233,.1)", padding: "18px 0", display: "flex", flexWrap: "wrap", gap: "8px 22px", fontSize: 13, color: "rgba(248,244,233,.6)" }}>
          {LANDINGS.map((l) => <Link key={l.slug} href={`/stay/${l.slug}`}>{l.title}</Link>)}
        </div>
        <div className="fbt">
          <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
          <span><Link href="/privacy-policy"><Tr k="privacy">Privacy Policy</Tr></Link> · <Link href="/terms"><Tr k="terms">Terms &amp; Conditions</Tr></Link> · <Link href="/booking-policy"><Tr k="bookingPolicy">Booking &amp; Cancellation Policy</Tr></Link></span>
          <span><Link href="/admin/login" rel="nofollow">Owner Login</Link> · Designed &amp; Developed by <b>{SITE.developer}</b></span>
        </div>
      </div>
    </footer>
  );
}
