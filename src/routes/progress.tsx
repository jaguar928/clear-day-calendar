import { createFileRoute } from "@tanstack/react-router";
import { Check, Flame, Lock, Percent, Sparkles, Trophy, X } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { BadgeArt } from "@/components/BadgeArt";
import { ProgressRing } from "@/components/ProgressRing";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToday } from "@/hooks/use-today";
import { BADGES, type BadgeInfo } from "@/lib/badges";
import { setGoal, useTracker } from "@/lib/store";
import {
  GOAL_PRESETS,
  MAX_GOAL,
  computeStats,
  goalProgress,
  isValidGoal,
  levelFor,
} from "@/lib/tracker";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Daymark — Progress" },
      { name: "description", content: "Your goal, level, badges and all-time numbers." },
      { property: "og:title", content: "Daymark — Progress" },
      { property: "og:description", content: "Your goal, level, badges and all-time numbers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgressPage,
});

const chipClass =
  "h-10 rounded-full border px-4 text-sm font-semibold transition-colors hover:bg-accent";
const chipActive = "border-primary bg-primary text-primary-foreground hover:bg-primary";

function ProgressPage() {
  const today = useToday();
  const { days, goal } = useTracker();
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState("");
  const [openBadge, setOpenBadge] = useState<BadgeInfo | null>(null);

  if (!today) return <div className="flex-1" aria-busy="true" />;

  const stats = computeStats(days, today);
  const level = levelFor(stats.totalClean);
  const openBadgeEarned = openBadge !== null && stats.bestStreak >= openBadge.days;
  const progress = goal === null ? null : goalProgress(stats.currentStreak, goal);
  const isPreset = goal !== null && GOAL_PRESETS.some((preset) => preset === goal);
  const customNumber = Number(customValue);
  const customValid = customValue.trim() !== "" && isValidGoal(customNumber);

  const submitCustom = (event: FormEvent) => {
    event.preventDefault();
    if (!customValid) return;
    setGoal(customNumber);
    setCustomOpen(false);
    setCustomValue("");
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-6">
      <h1 className="text-2xl font-semibold">Progress</h1>

      <Section title="Goal">
        <div className="flex flex-col items-center">
          {goal === null || progress === null ? (
            <ProgressRing fraction={0} label="No goal picked yet">
              <p className="px-6 text-center text-sm text-muted-foreground">Pick a goal below</p>
            </ProgressRing>
          ) : (
            <ProgressRing
              fraction={progress.fraction}
              label={`${Math.min(stats.currentStreak, goal)} of ${goal} days`}
            >
              <p className="text-4xl leading-none font-semibold tabular-nums" data-testid="goal-count">
                {Math.min(stats.currentStreak, goal)}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">of {goal} days</p>
            </ProgressRing>
          )}
          <p className="mt-3 text-center text-sm text-muted-foreground" data-testid="goal-message">
            {progress === null
              ? "A goal is a streak length to aim for."
              : progress.done
                ? "Goal reached. Pick a bigger one to keep going."
                : `${progress.remaining} ${progress.remaining === 1 ? "day" : "days"} to go.`}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {GOAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={goal === preset}
                onClick={() => {
                  setGoal(preset);
                  setCustomOpen(false);
                }}
                className={cn(chipClass, goal === preset && chipActive)}
              >
                {preset} days
              </button>
            ))}
            <button
              type="button"
              aria-pressed={goal !== null && !isPreset}
              onClick={() => setCustomOpen((open) => !open)}
              className={cn(chipClass, goal !== null && !isPreset && chipActive)}
            >
              {goal !== null && !isPreset ? `${goal} days` : "Custom"}
            </button>
          </div>
          {customOpen && (
            <form onSubmit={submitCustom} className="mt-3 flex w-full max-w-xs items-center gap-2">
              <label htmlFor="custom-goal" className="sr-only">
                Custom goal in days
              </label>
              <Input
                id="custom-goal"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_GOAL}
                placeholder="Number of days"
                value={customValue}
                onChange={(event) => setCustomValue(event.target.value)}
                className="h-11 text-base"
              />
              <button
                type="submit"
                disabled={!customValid}
                className="h-11 shrink-0 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-40"
              >
                Set goal
              </button>
            </form>
          )}
          {goal !== null && (
            <button
              type="button"
              onClick={() => setGoal(null)}
              className="mt-3 text-xs font-medium text-muted-foreground underline underline-offset-4"
            >
              Remove goal
            </button>
          )}
        </div>
      </Section>

      <Section title="Level">
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <span className="text-[10px] leading-none font-semibold uppercase">Level</span>
            <span className="text-2xl leading-tight font-semibold tabular-nums" data-testid="level-number">
              {level.level}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{level.title}</p>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-unlogged"
              role="progressbar"
              aria-label="Progress to next level"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(level.progress * 100)}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${Math.round(level.progress * 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {level.nextAt === null
                ? `${stats.totalClean} clean days. Top level reached.`
                : `${stats.totalClean} of ${level.nextAt} clean days to level ${level.level + 1}`}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Levels come from your total clean days, so a relapse never takes one away.
        </p>
      </Section>

      <Section title="Numbers">
        <div className="grid grid-cols-2 gap-2">
          <Figure icon={<Flame className="size-4 text-primary" aria-hidden />} label="Current streak" value={`${stats.currentStreak}`} testId="stat-current" />
          <Figure icon={<Trophy className="size-4 text-gold" aria-hidden />} label="Best streak" value={`${stats.bestStreak}`} testId="stat-best" />
          <Figure icon={<Check className="size-4 text-clean" aria-hidden />} label="Total clean days" value={`${stats.totalClean}`} testId="stat-clean" />
          <Figure icon={<X className="size-4 text-relapse" aria-hidden />} label="Relapsed days" value={`${stats.totalRelapse}`} testId="stat-relapse" />
          <Figure
            icon={<Percent className="size-4 text-muted-foreground" aria-hidden />}
            label="Success, all time"
            value={stats.successPct === null ? "–" : `${stats.successPct}%`}
            testId="stat-success"
          />
          <Figure
            icon={<Sparkles className="size-4 text-muted-foreground" aria-hidden />}
            label="Days logged"
            value={`${stats.totalClean + stats.totalRelapse}`}
            testId="stat-logged"
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Days you have not logged count as neither clean nor relapsed. A gap in the log ends a
          streak until you fill it in.
        </p>
      </Section>

      <Section title="Badges">
        <ul className="grid grid-cols-3 gap-2">
          {BADGES.map((badge) => {
            const earned = stats.bestStreak >= badge.days;
            return (
              <li key={badge.days}>
                <button
                  type="button"
                  data-earned={earned}
                  aria-label={`${badge.name}, ${badge.days}-day streak badge, ${earned ? "earned" : "locked"}`}
                  onClick={() => setOpenBadge(badge)}
                  className={cn(
                    "relative flex w-full flex-col items-center gap-1 rounded-2xl border px-2 pt-3 pb-3 text-center transition-transform active:scale-95",
                    earned ? "border-gold/40 bg-gold/10" : "border-transparent bg-unlogged/60",
                  )}
                >
                  {!earned && (
                    <Lock className="absolute top-2 right-2 size-3.5 text-muted-foreground/70" aria-hidden />
                  )}
                  <BadgeArt badge={badge} earned={earned} className="w-full max-w-20" />
                  <p className={cn("mt-1 text-sm leading-tight font-semibold", !earned && "text-muted-foreground")}>
                    {badge.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{badge.days} days</p>
                </button>
              </li>
            );
          })}
        </ul>
      </Section>

      <Dialog
        open={openBadge !== null}
        onOpenChange={(open) => {
          if (!open) setOpenBadge(null);
        }}
      >
        <DialogContent className="max-w-xs rounded-3xl border-border bg-card text-center">
          {openBadge && (
            <div className="flex flex-col items-center" data-testid="badge-detail">
              <div className="relative flex size-44 items-center justify-center">
                {openBadgeEarned && (
                  <div className="spotlight-glow pointer-events-none absolute inset-4 rounded-full" aria-hidden />
                )}
                <BadgeArt badge={openBadge} earned={openBadgeEarned} className="relative size-40" />
              </div>
              <p
                className={cn(
                  "mt-3 flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] uppercase",
                  openBadgeEarned ? "text-gold" : "text-muted-foreground",
                )}
              >
                {!openBadgeEarned && <Lock className="size-3.5" aria-hidden />}
                {openBadgeEarned ? "Earned" : "Locked"}
              </p>
              <DialogTitle className="mt-1 text-2xl font-semibold">{openBadge.name}</DialogTitle>
              <DialogDescription className="mt-1">
                {openBadgeEarned
                  ? `You reached a ${openBadge.days}-day streak.`
                  : `Reach a ${openBadge.days}-day streak to unlock it. Your best so far is ${stats.bestStreak} ${stats.bestStreak === 1 ? "day" : "days"}.`}
              </DialogDescription>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-4 rounded-3xl bg-card p-4">
      <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Figure({ icon, label, value, testId }: { icon: ReactNode; label: string; value: string; testId: string }) {
  return (
    <div className="rounded-2xl bg-background/60 p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-2xl font-semibold tabular-nums" data-testid={testId}>
        {value}
      </p>
    </div>
  );
}
