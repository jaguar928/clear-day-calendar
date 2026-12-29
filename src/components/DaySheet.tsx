import { Check, CircleDashed, X } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { logDay } from "@/lib/store";
import { parseKey, type DayStatus } from "@/lib/tracker";
import { cn } from "@/lib/utils";

type Props = {
  dayKey: string | null;
  status: DayStatus | undefined;
  todayKey: string;
  onClose: () => void;
};

const optionClass =
  "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-base font-medium transition-colors";

export function DaySheet({ dayKey, status, todayKey, onClose }: Props) {
  const label = dayKey
    ? parseKey(dayKey).toLocaleDateString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const choose = (next: DayStatus | null) => {
    if (dayKey) logDay(dayKey, next, todayKey);
    onClose();
  };

  return (
    <Drawer
      open={dayKey !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      shouldScaleBackground={false}
    >
      <DrawerContent className="mx-auto max-w-md border-border bg-card pb-[env(safe-area-inset-bottom)]">
        <DrawerHeader className="text-left">
          <DrawerTitle>{label}</DrawerTitle>
          <DrawerDescription>
            {dayKey === todayKey ? "How is today going?" : "Set how this day went."}
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-2 px-4 pb-5">
          <button
            type="button"
            onClick={() => choose("clean")}
            aria-pressed={status === "clean"}
            className={cn(
              optionClass,
              status === "clean" ? "border-clean bg-clean text-clean-foreground" : "hover:bg-accent",
            )}
          >
            <Check className="size-5" aria-hidden />
            Clean
          </button>
          <button
            type="button"
            onClick={() => choose("relapse")}
            aria-pressed={status === "relapse"}
            className={cn(
              optionClass,
              status === "relapse" ? "border-relapse bg-relapse/15 text-relapse" : "hover:bg-accent",
            )}
          >
            <X className="size-5" aria-hidden />
            Relapsed
          </button>
          <button
            type="button"
            onClick={() => choose(null)}
            aria-pressed={status === undefined}
            className={cn(
              optionClass,
              status === undefined ? "bg-unlogged text-foreground" : "text-muted-foreground hover:bg-accent",
            )}
          >
            <CircleDashed className="size-5" aria-hidden />
            Not logged
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
