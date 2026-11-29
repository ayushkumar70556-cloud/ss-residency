"use client";
import { motion, useReducedMotion, type Variants } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, y = 28, className = "" }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Image mask reveal — a curtain wipes away to uncover the image. */
export function MaskReveal({ children, className = "", direction = "up" }: { children: React.ReactNode; className?: string; direction?: "up" | "left" }) {
  const reduce = useReducedMotion();
  const hidden = direction === "up" ? "inset(100% 0 0 0)" : "inset(0 100% 0 0)";
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { clipPath: hidden }}
      whileInView={{ clipPath: "inset(0 0 0 0)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1.3, ease }}
    >
      <motion.div className="h-full w-full" initial={reduce ? false : { scale: 1.2 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Word-by-word heading reveal. */
export function TextReveal({ text, as: Tag = "h2", className = "", delay = 0 }: { text: string; as?: "h1" | "h2" | "h3"; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: delay } } };
  const word: Variants = { hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 0.9, ease } } };
  const MotionTag = motion[Tag];
  return (
    <MotionTag className={className} variants={container} initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, margin: "-40px" }} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom" aria-hidden>
          <motion.span className="inline-block" variants={word}>{w}&nbsp;</motion.span>
        </span>
      ))}
    </MotionTag>
  );
}

export function Stagger({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : "hidden"} whileInView="show" viewport={{ once: true, margin: "-60px" }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.14 } } }}>
      {children}
    </motion.div>
  );
}

export const staggerItem: Variants = { hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } } };
