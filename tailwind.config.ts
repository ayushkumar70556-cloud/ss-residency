import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#12382B", 900: "#0B261D", 700: "#1A4A39", 500: "#2C6650" },
        gold: { DEFAULT: "#C5A46D", light: "#DCC59A", dark: "#A8874F" },
        ivory: { DEFAULT: "#F8F4E9", dark: "#EFE8D6" },
        charcoal: { DEFAULT: "#171B19", 700: "#2A302D", 500: "#5A615D" },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: { luxe: "0.28em" },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(18,56,43,0.18)",
        card: "0 24px 60px -24px rgba(23,27,25,0.28)",
      },
      transitionTimingFunction: { luxe: "cubic-bezier(0.22, 1, 0.36, 1)" },
      keyframes: {
        scrollDot: { "0%": { transform: "translateY(0)", opacity: "1" }, "100%": { transform: "translateY(14px)", opacity: "0" } },
        kenburns: { "0%": { transform: "scale(1.12)" }, "100%": { transform: "scale(1)" } },
      },
      animation: { scrollDot: "scrollDot 1.8s ease-in-out infinite", kenburns: "kenburns 7s ease-out forwards" },
    },
  },
  plugins: [],
};
export default config;
