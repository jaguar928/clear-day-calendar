import { createFileRoute } from "@tanstack/react-router";
import { Check, ChevronLeft, ChevronRight, Flame, Trophy, X } from "lucide-react";
import { useRef, useState } from "react";

import { DaySheet } from "@/components/DaySheet";
import { useToday } from "@/hooks/use-today";
import { logDay, useTracker } from "@/lib/store";
import {
  computeStats,
  monthCells,
  monthStats,
  parseKey,
  shiftMonth,
  type DayStatus,
} from "@/lib/tracker";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { m?: string } => {
    const m = search["m"];
    return typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? { m } : {};
  },
  head: () => ({
    meta: [
      { title: "Daymark — Calendar" },
      { name: "description", content: "Your month at a glance, with your current streak." },
      { property: "og:title", content: "Daymark — Calendar" },
      { property: "og:description", content: "Your month at a glance, with your current streak." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CalendarPage,
});

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function statusWord(status: DayStatus | undefined): string {
  if (status === "clean") return "clean";
  if (status === "relapse") return "relapsed";
  return "not logged";
}

function CalendarPage() {
  const today = useToday();
  const { days } = useTracker();
  const { m } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  if (!today) return <div className="flex-1" aria-busy="true" />;

  const currentMonth = today.slice(0, 7);
  const month = m !== undefined && m <= currentMonth ? m : currentMonth;
  const stats = computeStats(days, today);
  const thisMonth = monthStats(days, month, today);
  const cells = monthCells(month);
  const weeks = cells.length / 7;
  const todayStatus = days[today];
  const canGoNext = month < currentMonth;

  const goTo = (next: string) => {
    if (next > currentMonth) return;
    void navigate({ to: ".", search: next === currentMonth ? {} : { m: next }, replace: true });
  };

  const monthLabel = parseKey(`${month}-01`).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <header className="flex items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Flame className="size-6" aria-hidden />
          </div>
          <div>
            <p className="text-4xl leading-none font-semibold tabular-nums" data-testid="current-streak">
              {stats.currentStreak}
            </p>
            <p className="mt-1 text-xs tracking-wide text-muted-foreground uppercase">
              {stats.currentStreak === 1 ? "day streak" : "days streak"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-sm text-muted-foreground">
          <Trophy className="size-4 text-gold" aria-hidden />
          Best <span className="font-semibold text-foreground tabular-nums" data-testid="best-streak">{stats.bestStreak}</span>
        </div>
      </header>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => goTo(shiftMonth(month, -1))}
          className="flex size-10 items-center justify-center rounded-full bg-card text-foreground transition-colors hover:bg-accent"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <div className="text-center">
          <h1 className="text-lg font-semibold">{monthLabel}</h1>
          {month !== currentMonth && (
            <button
              type="button"
              onClick={() => goTo(currentMonth)}
              className="text-xs font-medium text-primary"
            >
              Back to this month
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label="Next month"
          disabled={!canGoNext}
          onClick={() => goTo(shiftMonth(month, 1))}
          className="flex size-10 items-center justify-center rounded-full bg-card text-foreground transition-colors hover:bg-accent disabled:opacity-30"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {WEEKDAYS.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div
        className="mt-2 grid min-h-0 flex-1 touch-pan-y grid-cols-7 gap-1.5"
        style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` }}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          const touch = event.changedTouches[0];
          touchStart.current = null;
          if (!start || !touch) return;
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
          goTo(shiftMonth(month, dx > 0 ? -1 : 1));
        }}
      >
        {cells.map((cell, index) => {
          if (!cell) return <div key={`blank-${index}`} />;
          const status = days[cell.key];
          const future = cell.key > today;
          const isToday = cell.key === today;
          const dateLabel = parseKey(cell.key).toLocaleDateString(undefined, {
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          return (
            <button
              key={cell.key}
              type="button"
              disabled={future}
              data-status={future ? "future" : (status ?? "none")}
              aria-label={`${dateLabel}, ${future ? "not yet" : statusWord(status)}${isToday ? ", today" : ""}`}
              onClick={() => setSelected(cell.key)}
              className={cn(
                "relative flex min-h-9 items-center justify-center overflow-hidden rounded-xl text-base font-medium tabular-nums transition-transform active:scale-95",
                future && "text-muted-foreground/35",
                !future && status === undefined && "bg-unlogged text-muted-foreground",
                status === "clean" && "bg-clean font-semibold text-clean-foreground",
                status === "relapse" && "bg-relapse/10 text-muted-foreground",
                isToday && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
              )}
            >
              {status === "relapse" && (
                <svg
                  aria-hidden
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 size-full stroke-relapse opacity-45"
                >
                  <line x1="18" y1="18" x2="82" y2="82" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  <line x1="82" y1="18" x2="18" y2="82" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
              )}
              <span className="relative">{cell.day}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <MonthFigure label="Clean days" value={String(thisMonth.clean)} testId="month-clean" />
        <MonthFigure label="Relapsed" value={String(thisMonth.relapse)} testId="month-relapse" />
        <MonthFigure
          label="Success"
          value={thisMonth.successPct === null ? "–" : `${thisMonth.successPct}%`}
          testId="month-success"
        />
      </div>

      <div className="py-3">
        {todayStatus === undefined ? (
          <div className="flex items-center gap-2">
            <p className="mr-auto text-sm font-medium text-muted-foreground">Log today</p>
            <button
              type="button"
              onClick={() => logDay(today, "relapse", today)}
              className="flex h-12 items-center gap-2 rounded-xl border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              <X className="size-4 text-relapse" aria-hidden />
              Relapsed
            </button>
            <button
              type="button"
              onClick={() => logDay(today, "clean", today)}
              className="flex h-12 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Check className="size-4" aria-hidden />
              Clean
            </button>
          </div>
        ) : (
          <div className="flex h-12 items-center justify-between gap-2 rounded-xl bg-card px-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              {todayStatus === "clean" ? (
                <Check className="size-4 text-clean" aria-hidden />
              ) : (
                <X className="size-4 text-relapse" aria-hidden />
              )}
              Today is logged as {statusWord(todayStatus)}
            </p>
            <button
              type="button"
              onClick={() => setSelected(today)}
              className="text-sm font-semibold text-primary"
            >
              Change
            </button>
          </div>
        )}
      </div>

      <DaySheet
        dayKey={selected}
        status={selected ? days[selected] : undefined}
        todayKey={today}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

function MonthFigure({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <div className="rounded-xl bg-card px-2 py-2">
      <p className="text-lg leading-tight font-semibold tabular-nums" data-testid={testId}>
        {value}
      </p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
