import {
  BedDouble, Binoculars, Bus, Camera, Car, Church, Coffee, Droplets, FileCheck2, Gem, HeartHandshake, Landmark, Map, Mountain, PartyPopper, Plane, Sailboat,
  Sparkles, Sunset, Ticket, Train, TreePalm, Utensils, Waves, type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  Map, Plane, Sailboat, Ticket, FileCheck2, Binoculars, PartyPopper, Gem, Mountain, Droplets, Sunset, Car, Bus, Train, Camera, Utensils, Coffee,
  BedDouble, TreePalm, Waves, Landmark, Church, HeartHandshake, Sparkles,
};
export const ICON_NAMES = Object.keys(ICONS);

export function ServiceIcon({ name, size = 24, strokeWidth = 1.6, className }: { name: string; size?: number; strokeWidth?: number; className?: string }) {
  const I = ICONS[name] || Sparkles;
  return <I size={size} strokeWidth={strokeWidth} className={className} aria-hidden />;
}
