// Artwork and names for the streak badges; the rule for earning one is in tracker.ts.
export type BadgeInfo = { days: number; name: string; art: number; lockedArt: number };

export const BADGES: readonly BadgeInfo[] = [
  { days: 3, name: "Spark", art: require("../assets/badges/badge-3.webp"), lockedArt: require("../assets/badges/badge-3-locked.webp") },
  { days: 7, name: "Foothold", art: require("../assets/badges/badge-7.webp"), lockedArt: require("../assets/badges/badge-7-locked.webp") },
  { days: 14, name: "Guardian", art: require("../assets/badges/badge-14.webp"), lockedArt: require("../assets/badges/badge-14-locked.webp") },
  { days: 30, name: "Full Moon", art: require("../assets/badges/badge-30.webp"), lockedArt: require("../assets/badges/badge-30-locked.webp") },
  { days: 60, name: "Radiant", art: require("../assets/badges/badge-60.webp"), lockedArt: require("../assets/badges/badge-60-locked.webp") },
  { days: 90, name: "Crown", art: require("../assets/badges/badge-90.webp"), lockedArt: require("../assets/badges/badge-90-locked.webp") },
];

export function badgeFor(days: number): BadgeInfo | undefined {
  return BADGES.find((badge) => badge.days === days);
}
