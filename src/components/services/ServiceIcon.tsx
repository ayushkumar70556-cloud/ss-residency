import { Binoculars, Droplets, FileCheck2, Gem, Map, Mountain, PartyPopper, Plane, Sailboat, Sparkles, Sunset, Ticket, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = { Map, Plane, Sailboat, Ticket, FileCheck2, Binoculars, PartyPopper, Gem, Mountain, Droplets, Sunset };

export function ServiceIcon({ name, size = 24, strokeWidth = 1.6, className }: { name: string; size?: number; strokeWidth?: number; className?: string }) {
  const I = ICONS[name] || Sparkles;
  return <I size={size} strokeWidth={strokeWidth} className={className} aria-hidden />;
}
