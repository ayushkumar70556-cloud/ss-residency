import Image from "next/image";
import Link from "next/link";
import { Sailboat, Landmark, Drama, Leaf, Sprout, type LucideIcon } from "lucide-react";
import Arrow from "../ui/Arrow";
import { EXPLORE } from "@/config/site";
import { IMAGES } from "@/config/images";
import { Split, Tr } from "../i18n/LangProvider";

const ICONS: Record<string, LucideIcon> = { Sailboat, Landmark, Drama, Leaf, Sprout };

export default function Explore({ full = false, heading = true, image = IMAGES.backwaters }: { full?: boolean; heading?: boolean; image?: { src: string; alt: string } }) {
  const items = full ? EXPLORE : EXPLORE.slice(0, 4);
  return (
    <section id="explore" aria-label="Explore Kerala">
      {heading && (
        <div className="exb">
          <div className="pxw" data-par=".14"><Image src={image.src} alt={image.alt} fill sizes="100vw" style={{ objectFit: "cover" }} /></div>
          <div className="wrap">
            <div className="rv">
              <div className="eye"><Tr k="exEye">EXPLORE KERALA</Tr></div>
              <h2><Split k="exH" text="Discover the Beauty Beyond Your Stay" /></h2>
              <p><Tr k="exP">Experience the natural beauty around Kadapra and the serenity of God&apos;s Own Country — at your own pace.</Tr></p>
              <Link href={full ? "/contact" : "/explore-kerala"} className="btn ghost mag">{full ? "Ask Our Hosts" : <Tr k="exMore">Explore More</Tr>} <Arrow /></Link>
            </div>
          </div>
          <span className="rep" style={{ left: "auto", right: 14, zIndex: 3 }}>Representative image</span>
        </div>
      )}
      <div className="wrap">
        <div className="exg">
          {items.map((e, i) => {
            const Icon = ICONS[e.icon] || Leaf;
            return (
              <article key={e.title} className="exc rv" style={{ "--d": i } as React.CSSProperties}>
                <Icon strokeWidth={1.3} /><h3><Tr k={`x${i + 1}`}>{e.title}</Tr></h3><p><Tr k={`x${i + 1}d`}>{e.text}</Tr></p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
