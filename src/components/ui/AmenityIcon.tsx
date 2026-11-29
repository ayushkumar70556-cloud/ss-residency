import { Wifi, AirVent, Car, Users, Sparkles, CookingPot, Tv, ShowerHead, Coffee, Trees, BedDouble, ShieldCheck, type LucideIcon } from "lucide-react";

export const ICONS: Record<string, LucideIcon> = { Wifi, AirVent, Car, Users, Sparkles, CookingPot, Tv, ShowerHead, Coffee, Trees, BedDouble, ShieldCheck };

export default function AmenityIcon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  const Icon = ICONS[name] || Sparkles;
  return <Icon className={className} strokeWidth={1.2} aria-hidden />;
}
