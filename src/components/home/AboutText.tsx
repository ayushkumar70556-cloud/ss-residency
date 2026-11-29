"use client";
import { useLang } from "../i18n/LangProvider";

/** About copy: admin-edited English paragraphs, or the translated summary in HI/ML. */
export default function AboutText({ text }: { text: string }) {
  const { lang, t } = useLang();
  if (lang !== "en") return <p>{t("aboutP")}</p>;
  return <>{text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</>;
}
