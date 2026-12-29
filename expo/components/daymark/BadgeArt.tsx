import { Image } from "expo-image";

import type { BadgeInfo } from "@/lib/badges";

type Props = { badge: BadgeInfo; earned: boolean; size: number };

/** The medal: full colour once earned, plain grey while locked. */
export function BadgeArt({ badge, earned, size }: Props) {
  return (
    <Image
      source={earned ? badge.art : badge.lockedArt}
      contentFit="contain"
      accessible={false}
      style={{ width: size, height: size, opacity: earned ? 1 : 0.8 }}
    />
  );
}
