import type { BadgeInfo } from "@/lib/badges";
import { cn } from "@/lib/utils";

type Props = { badge: BadgeInfo; earned: boolean; className?: string };

/** The badge picture: full colour once earned, plain grey while locked. */
export function BadgeArt({ badge, earned, className }: Props) {
  return (
    <img
      src={badge.art}
      alt=""
      width={512}
      height={512}
      draggable={false}
      className={cn(
        "aspect-square object-contain select-none",
        earned ? "badge-earned" : "badge-locked",
        className,
      )}
    />
  );
}
