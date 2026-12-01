"use client";

/** Smoothly scrolls to an element by id, leaving room for the sticky header; updates the #hash without a router navigation. */
export function scrollToId(id: string, opts: { updateHash?: boolean; instant?: boolean } = {}) {
  const el = document.getElementById(id);
  if (!el) return false;
  const header = document.getElementById("hd");
  const offset = (header?.getBoundingClientRect().height || 70) + 8;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
  const lenis = (window as unknown as { __lenis?: { scrollTo: (n: number, o?: { immediate?: boolean }) => void } }).__lenis;
  if (lenis) lenis.scrollTo(top, { immediate: !!opts.instant });
  else window.scrollTo({ top, behavior: opts.instant ? "auto" : "smooth" });
  if (opts.updateHash !== false && window.location.hash !== `#${id}`) {
    history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  return true;
}
