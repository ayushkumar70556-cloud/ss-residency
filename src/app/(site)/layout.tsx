import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import Loader from "@/components/layout/Loader";
import Motion from "@/components/layout/Motion";
import SmoothScroll from "@/components/layout/SmoothScroll";
import OfferBanner from "@/components/layout/OfferBanner";
import Pwa from "@/components/layout/Pwa";
import { LangProvider } from "@/components/i18n/LangProvider";
import { AccountProvider } from "@/components/account/AccountProvider";
import { getAccommodations, getSettings } from "@/lib/data";
import { getServices } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, rooms, services] = await Promise.all([getSettings(), getAccommodations(), getServices()]);
  const contact = { phone: s.phone, whatsapp: s.whatsapp, email: s.email, addressLine: s.addressLine, social: s.social };
  return (
    <LangProvider>
    <AccountProvider>
    <SmoothScroll>
      <noscript><style>{`.rv,.mask,.bk,.fi{opacity:1!important;transform:none!important;clip-path:none!important}.ln>span,.sp>i{transform:none!important;opacity:1!important}`}</style></noscript>
      <Loader />
      <Motion />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[500] focus:bg-gold focus:px-4 focus:py-2">Skip to content</a>
      <OfferBanner offer={s.offer} />
      <Header phone={s.phone} email={s.email} services={services.map((x) => ({ slug: x.slug, title: x.title, short: x.short, icon: x.icon }))} />
      <main id="main">{children}</main>
      <Footer contact={contact} rooms={rooms.map((r) => ({ name: r.name, slug: r.slug }))} />
      <FloatingActions phone={s.phone} whatsapp={s.whatsapp} />
      <Pwa />
    </SmoothScroll>
    </AccountProvider>
    </LangProvider>
  );
}
