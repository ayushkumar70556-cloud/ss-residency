import PageHero from "./PageHero";
import { IMAGES } from "@/config/images";

export default function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string }[] }) {
  return (
    <>
      <PageHero slot="pageLegal" eyebrow="Policies" title={title} image={IMAGES.landscape.src} alt={IMAGES.landscape.alt} />
      <section className="py-20">
        <div className="container-luxe max-w-3xl">
          <p className="mb-4 text-xs uppercase tracking-[0.2em] text-charcoal-500">Last updated: {updated}</p>
          <p className="mb-10 border border-gold/40 bg-gold/10 p-4 text-sm text-charcoal-700">This is a template policy. It must be reviewed and approved by the property owner (and legal counsel where appropriate) before publication.</p>
          <div className="space-y-10">
            {sections.map((s) => (
              <div key={s.h}>
                <h2 className="text-3xl text-forest">{s.h}</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-charcoal-500">{s.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
