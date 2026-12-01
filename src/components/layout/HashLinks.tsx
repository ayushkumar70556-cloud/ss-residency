"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { scrollToId } from "@/lib/scrollTo";

/**
 * Same-page section links ("/#packages", "#boating"): scroll smoothly instead of letting the router
 * re-navigate (which jumped back to the top on phones). Also scrolls to the #section after arriving from another page.
 */
export default function HashLinks() {
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      if (!url.hash || url.hash === "#") {
        // "Home"/logo while already on this page → back to the top
        if (url.search !== window.location.search) return;
        e.preventDefault();
        if (window.location.hash) { history.replaceState(history.state, "", url.pathname + url.search); window.dispatchEvent(new HashChangeEvent("hashchange")); }
        const lenis = (window as unknown as { __lenis?: { scrollTo: (n: number) => void } }).__lenis;
        setTimeout(() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" })), 40);
        return;
      }
      const id = decodeURIComponent(url.hash.slice(1));
      if (!document.getElementById(id)) return;
      e.preventDefault(); // Next <Link> skips navigation when the click is already handled
      // let menus close (and body scrolling unlock) before measuring
      setTimeout(() => scrollToId(id), 40);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    // wait for images/fonts to settle so the position is right
    const t1 = setTimeout(() => scrollToId(id, { updateHash: false, instant: true }), 120);
    const t2 = setTimeout(() => scrollToId(id, { updateHash: false }), 700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [pathname]);

  return null;
}
