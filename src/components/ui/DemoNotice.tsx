import { DEMO_MODE } from "@/config/site";

/** Shown only in demo mode, so unverified content is never presented as fact. */
export default function DemoNotice({ children }: { children: React.ReactNode }) {
  if (!DEMO_MODE) return null;
  return (
    <p className="mx-auto mt-6 max-w-2xl border border-gold/40 bg-gold/10 px-4 py-2.5 text-center text-xs leading-relaxed text-charcoal-700">
      <span className="font-semibold uppercase tracking-[0.14em] text-gold-dark">Demo preview · </span>
      {children}
    </p>
  );
}
