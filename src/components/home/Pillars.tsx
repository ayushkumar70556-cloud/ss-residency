import { Flower2, Handshake, Headset } from "lucide-react";
import { Tr } from "../i18n/LangProvider";

const P = [
  { Icon: Flower2, k: "p1", t: "Peaceful Stays", d: "Relax in a calm and quiet setting." },
  { Icon: Handshake, k: "p2", t: "Warm Hospitality", d: "A caring and friendly stay experience." },
  { Icon: Headset, k: "p3", t: "Direct Enquiries", d: "Get in touch easily for bookings and details." },
];

export default function Pillars() {
  return (
    <section className="pil" aria-label="Why stay with us">
      <div className="wrap pg">
        {P.map(({ Icon, k, t, d }, i) => (
          <div key={t} className="rv" style={{ "--d": i } as React.CSSProperties}>
            <Icon strokeWidth={1.2} /><h3><Tr k={k}>{t}</Tr></h3><p><Tr k={k + "d"}>{d}</Tr></p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Marquee() {
  const items = ["Peaceful Stays", "Warm Hospitality", "Kadapra · Thiruvalla", "Direct Enquiries", "God's Own Country"];
  const all = [...items, ...items];
  return (
    <div className="mq" aria-hidden="true">
      <div>
        {all.map((t, i) => (
          <span key={i} style={{ display: "inline-flex", gap: 46 }}>
            <span>{t}</span>
            <b>✦</b>
          </span>
        ))}
      </div>
    </div>
  );
}
