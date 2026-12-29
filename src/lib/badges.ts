// Artwork and names for the streak badges; the rule for earning one is in tracker.ts.
import badge3 from "@/assets/badges/badge-3.webp.asset.json";
import badge7 from "@/assets/badges/badge-7.webp.asset.json";
import badge14 from "@/assets/badges/badge-14.webp.asset.json";
import badge30 from "@/assets/badges/badge-30.webp.asset.json";
import badge60 from "@/assets/badges/badge-60.webp.asset.json";
import badge90 from "@/assets/badges/badge-90.webp.asset.json";

export type BadgeInfo = { days: number; name: string; art: string };

export const BADGES: readonly BadgeInfo[] = [
  { days: 3, name: "Spark", art: badge3.url },
  { days: 7, name: "Foothold", art: badge7.url },
  { days: 14, name: "Guardian", art: badge14.url },
  { days: 30, name: "Full Moon", art: badge30.url },
  { days: 60, name: "Radiant", art: badge60.url },
  { days: 90, name: "Crown", art: badge90.url },
];

export function badgeFor(days: number): BadgeInfo | undefined {
  return BADGES.find((badge) => badge.days === days);
}
