"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Review } from "@/config/site";

/** Renders ONLY genuine published reviews. Parent hides the section when the list is empty. */
export default function Testimonials({ reviews }: { reviews: Review[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reviews.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % reviews.length), 7000);
    return () => clearInterval(t);
  }, [reviews.length]);
  if (!reviews.length) return null;
  const r = reviews[i];
  return (
    <div className="mx-auto max-w-3xl text-center">
      <span className="font-serif text-8xl leading-none text-gold/50" aria-hidden>&ldquo;</span>
      <AnimatePresence mode="wait">
        <motion.figure key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6 }}>
          <div className="mb-6 flex justify-center gap-1" aria-label={`${r.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, k) => <Star key={k} className={`h-4 w-4 ${k < r.rating ? "fill-gold text-gold" : "text-gold/30"}`} />)}
          </div>
          <blockquote className="font-serif text-2xl leading-snug text-forest md:text-[2rem]">{r.text}</blockquote>
          <figcaption className="mt-8 flex items-center justify-center gap-3">
            {r.photo && <Image src={r.photo} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />}
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-charcoal-500">{r.name}</span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      {reviews.length > 1 && (
        <div className="mt-10 flex justify-center gap-3">
          <button onClick={() => setI((x) => (x - 1 + reviews.length) % reviews.length)} className="flex h-12 w-12 items-center justify-center border border-forest/20 text-forest hover:bg-forest hover:text-ivory" aria-label="Previous review"><ChevronLeft className="h-5 w-5" /></button>
          <button onClick={() => setI((x) => (x + 1) % reviews.length)} className="flex h-12 w-12 items-center justify-center border border-forest/20 text-forest hover:bg-forest hover:text-ivory" aria-label="Next review"><ChevronRight className="h-5 w-5" /></button>
        </div>
      )}
    </div>
  );
}
