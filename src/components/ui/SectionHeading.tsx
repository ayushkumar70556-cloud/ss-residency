import { Split, Tr } from "../i18n/LangProvider";

type Props = { eyebrow: string; title: string; intro?: string; align?: "center" | "left"; light?: boolean; k?: { eye?: string; title?: string; intro?: string } };

/** Section heading with letter-by-letter title reveal and optional translation keys. */
export default function SectionHeading({ eyebrow, title, intro, align = "center", light = false, k = {} }: Props) {
  return (
    <div className={`rv ${align === "center" ? "ctr" : ""}`} style={{ marginBottom: "clamp(36px,5vw,56px)" }}>
      <div className="eye" style={light ? { color: "var(--gl)" } : undefined}>{k.eye ? <Tr k={k.eye}>{eyebrow.toUpperCase()}</Tr> : eyebrow.toUpperCase()}</div>
      <h2 className="h2" style={light ? { color: "#F8F4E9" } : undefined}><Split k={k.title} text={title} /></h2>
      {intro && <p className="lede" style={light ? { color: "rgba(248,244,233,.72)" } : undefined}>{k.intro ? <Tr k={k.intro}>{intro}</Tr> : intro}</p>}
    </div>
  );
}
