import Image from "next/image";
import Link from "next/link";
import Arrow from "../ui/Arrow";
import { IMAGES } from "@/config/images";
import { Split, Tr } from "../i18n/LangProvider";
import AboutText from "./AboutText";

const Leaf = () => (
  <svg className="leaf" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M190 10 C120 40 60 90 10 190" fill="none" stroke="#9BB08A" strokeWidth="2" />
    <g fill="#B7C7A4">
      <path d="M170 22c-10 18-30 24-46 20 8-16 28-24 46-20Z" /><path d="M150 36c-4 20-22 32-40 30 4-18 22-30 40-30Z" /><path d="M130 52c-2 20-18 34-36 34 2-18 18-32 36-34Z" /><path d="M110 70c0 20-14 36-32 38 0-18 14-34 32-38Z" /><path d="M92 90c2 20-10 38-28 42-2-18 10-36 28-42Z" /><path d="M160 30c18 6 30 22 28 40-16-6-28-22-28-40Z" /><path d="M140 44c18 8 28 26 24 44-16-8-26-26-24-44Z" /><path d="M120 62c18 10 26 28 20 46-14-10-24-28-20-46Z" />
    </g>
  </svg>
);

export default function AboutSection({ title, text, cta = true, main = IMAGES.veranda, second = IMAGES.entrance }: { title: string; text: string; cta?: boolean; main?: { src: string; alt: string }; second?: { src: string; alt: string } }) {
  return (
    <section className="band" id="about" style={{ paddingTop: "clamp(50px,7vw,90px)" }}>
      <div className="wrap ab">
        <div className="abi">
          <div className="ph m1 mask">
            <Image src={main.src} alt={main.alt} fill sizes="(min-width:920px) 45vw, 90vw" />
            <span className="rep">Representative image</span>
          </div>
          <div className="ph m2 mask" style={{ transitionDelay: ".3s" }}>
            <Image src={second.src} alt={second.alt} fill sizes="25vw" />
          </div>
          <div className="badge rv" style={{ "--d": 3 } as React.CSSProperties}>
            <Image src="/images/logo-96.webp" alt="" width={40} height={40} />
            <span><b>Homely stays</b><small>in Kadapra, Thiruvalla</small></span>
          </div>
        </div>
        <div className="abt rv">
          <Leaf />
          <div className="eye"><Tr k="aboutEye">ABOUT SS RESIDENCY</Tr></div>
          <h2 className="h2"><Split k="aboutH" text={title} /></h2>
          <AboutText text={text} />
          {cta && (
            <div style={{ marginTop: 30, display: "flex", flexWrap: "wrap", gap: 22, alignItems: "center" }}>
              <Link href="/about" className="btn line mag"><Tr k="discover" /> <Arrow /></Link>
              <Link href="/contact" className="ulink"><Tr k="talk" /></Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
