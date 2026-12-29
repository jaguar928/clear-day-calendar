import * as DialogPrimitive from "@radix-ui/react-dialog";

import { BadgeArt } from "@/components/BadgeArt";
import { badgeFor } from "@/lib/badges";
import { dismissSpotlight, useSpotlight } from "@/lib/store";

/** Full-screen moment shown once when a badge is earned: the grey badge turns to colour under a spotlight. */
export function BadgeSpotlight() {
  const days = useSpotlight();
  const badge = days === null ? undefined : badgeFor(days);

  return (
    <DialogPrimitive.Root
      open={badge !== undefined}
      onOpenChange={(open) => {
        if (!open) dismissSpotlight();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/92 backdrop-blur-sm" />
        <DialogPrimitive.Content
          data-testid="badge-spotlight"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-center outline-hidden"
        >
          {badge && (
            <>
              <div className="spotlight-beam pointer-events-none absolute inset-0" aria-hidden />
              <div className="relative flex size-64 items-center justify-center">
                <div className="spotlight-rays pointer-events-none absolute -inset-16" aria-hidden />
                <div className="spotlight-glow pointer-events-none absolute inset-4 rounded-full" aria-hidden />
                <BadgeArt badge={badge} earned className="badge-reveal relative size-56" />
              </div>
              <div className="spotlight-text relative mt-6">
                <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
                  Badge unlocked
                </p>
                <DialogPrimitive.Title className="mt-2 text-3xl font-semibold">
                  {badge.name}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 text-muted-foreground">
                  You reached a {badge.days}-day streak.
                </DialogPrimitive.Description>
                <DialogPrimitive.Close className="mt-8 h-12 rounded-xl bg-primary px-8 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
                  Continue
                </DialogPrimitive.Close>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
