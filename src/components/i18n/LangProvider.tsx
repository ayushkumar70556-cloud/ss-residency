"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DICT, LANGS, type Lang } from "@/config/i18n";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; tl: (k: string) => string[] };
const LangCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => String(DICT.en[k] ?? k), tl: (k) => (DICT.en[k] as string[]) || [] });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("ssr-lang"); } catch {}
    if (saved && saved in DICT) setLangState(saved as Lang);
  }, []);
  useEffect(() => {
    document.documentElement.lang = LANGS.find((l) => l.code === lang)?.html || "en-IN";
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("ssr-lang", l); } catch {}
  }, []);
  const t = useCallback((k: string) => String(DICT[lang][k] ?? DICT.en[k] ?? k), [lang]);
  const tl = useCallback((k: string) => (DICT[lang][k] ?? DICT.en[k] ?? []) as string[], [lang]);
  return <LangCtx.Provider value={{ lang, setLang, t, tl }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/**
 * Translatable text for server components.
 * In English it renders `children` (which may come from the database / admin), otherwise the dictionary entry.
 */
export function Tr({ k, children }: { k: string; children?: React.ReactNode }) {
  const { lang, t } = useLang();
  if (lang === "en" && children !== undefined) return <>{children}</>;
  return <>{lang === "en" ? t(k) : DICT[lang][k] !== undefined ? t(k) : children ?? t(k)}</>;
}

/** Heading text revealed letter-by-letter (EN) or word-by-word (HI/ML, keeps conjuncts intact). Parent .rv/.h2 gets .vis. */
export function Split({ k, text }: { k?: string; text: string }) {
  const { lang } = useLang();
  const value = lang !== "en" && k && DICT[lang][k] !== undefined ? String(DICT[lang][k]) : text;
  const words = value.split(" ");
  let n = 0;
  return (
    <span aria-label={value}>
      {words.map((w, wi) => (
        <span key={wi + w} aria-hidden>
          <span className="sp">
            {(lang === "en" ? Array.from(w) : [w]).map((c, ci) => (
              <i key={ci} style={{ "--i": n++ } as React.CSSProperties}>{c}</i>
            ))}
          </span>
          {wi < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

export function LangSelect() {
  const { lang, setLang } = useLang();
  return (
    <select className="lng" aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
      {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
    </select>
  );
}
