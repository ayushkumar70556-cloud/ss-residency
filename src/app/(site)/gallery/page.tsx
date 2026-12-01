import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Gallery from "@/components/home/Gallery";
import { getGallery } from "@/lib/data";
import { IMAGES } from "@/config/images";

export const revalidate = 300;
export const metadata: Metadata = { title: "Gallery", description: "Photo gallery of SS Residency Holiday Homes and the surroundings of Kadapra, Thiruvalla, Kerala.", alternates: { canonical: "/gallery" } };

export default async function GalleryPage() {
  const items = await getGallery();
  const anyRep = items.some((i) => i.representative);
  return (
    <>
      <PageHero slot="pageGallery" eyebrow="Gallery" title="Moments of Calm" image={IMAGES.exterior.src} alt={IMAGES.exterior.alt} />
      <section className="py-20 md:py-28">
        <div className="container-luxe">
          {anyRep && <p className="mx-auto mb-10 max-w-xl text-center text-sm text-charcoal-500">Images marked “Representative image” are illustrative stock photographs and not actual photographs of SS Residency.</p>}
          <Gallery items={items} />
        </div>
      </section>
    </>
  );
}
