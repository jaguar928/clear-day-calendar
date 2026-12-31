// Pure rules for the tracker: dates, streaks, monthly numbers, levels, badges and goals.

export type DayStatus = "clean" | "relapse";
export type DayMap = Readonly<Record<string, DayStatus>>;

const pad = (n: number) => String(n).padStart(2, "0");

/** Day key in local time, "YYYY-MM-DD". monthIndex is 0-based. */
export function toKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

export function keyOfDate(date: Date): string {
  return toKey(date.getFullYear(), date.getMonth(), date.getDate());
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function addDays(key: string, amount: number): string {
  const date = parseKey(key);
  date.setDate(date.getDate() + amount);
  return keyOfDate(date);
}

export function isDayKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && keyOfDate(parseKey(value)) === value;
}

/** Month key "YYYY-MM" moved by a number of months. */
export function shiftMonth(monthKey: string, amount: number): string {
  const [y, m] = monthKey.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1 + amount, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export type MonthCell = { key: string; day: number } | null;

/** Cells of a month in full weeks starting on Monday; null pads the first and last week. */
export function monthCells(monthKey: string): MonthCell[] {
  const [y, m] = monthKey.split("-").map(Number);
  const year = y ?? 1970;
  const monthIndex = (m ?? 1) - 1;
  const offset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: MonthCell[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push({ key: toKey(year, monthIndex, day), day });
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function percent(clean: number, relapse: number): number | null {
  const logged = clean + relapse;
  return logged === 0 ? null : Math.round((clean / logged) * 100);
}

export type Stats = {
  currentStreak: number;
  bestStreak: number;
  totalClean: number;
  totalRelapse: number;
  /** Clean share of logged days, or null when nothing is logged. */
  successPct: number | null;
};

/**
 * A streak is a run of clean days on consecutive dates. A relapse or a day that is not
 * logged ends the run, except today: until today is logged, the run ending yesterday counts.
 * Days that are not logged count in no total and no percentage.
 */
export function computeStats(days: DayMap, todayKey: string): Stats {
  const keys = Object.keys(days)
    .filter((key) => key <= todayKey)
    .sort();
  let totalClean = 0;
  let totalRelapse = 0;
  let bestStreak = 0;
  let run = 0;
  let previousClean: string | null = null;
  for (const key of keys) {
    if (days[key] === "clean") {
      totalClean++;
      run = previousClean !== null && addDays(previousClean, 1) === key ? run + 1 : 1;
      previousClean = key;
      if (run > bestStreak) bestStreak = run;
    } else {
      totalRelapse++;
    }
  }

  let currentStreak = 0;
  let cursor = days[todayKey] === undefined ? addDays(todayKey, -1) : todayKey;
  while (days[cursor] === "clean") {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }

  return {
    currentStreak,
    bestStreak,
    totalClean,
    totalRelapse,
    successPct: percent(totalClean, totalRelapse),
  };
}

export type MonthStats = { clean: number; relapse: number; successPct: number | null };

export function monthStats(days: DayMap, monthKey: string, todayKey: string): MonthStats {
  let clean = 0;
  let relapse = 0;
  for (const [key, status] of Object.entries(days)) {
    if (!key.startsWith(`${monthKey}-`) || key > todayKey) continue;
    if (status === "clean") clean++;
    else relapse++;
  }
  return { clean, relapse, successPct: percent(clean, relapse) };
}

/** Levels grow with total clean days, so a relapse never lowers the level. */
export const LEVELS = [
  { min: 0, title: "Beginner" },
  { min: 5, title: "Starter" },
  { min: 15, title: "Steady" },
  { min: 30, title: "Committed" },
  { min: 60, title: "Disciplined" },
  { min: 100, title: "Resilient" },
  { min: 150, title: "Strong" },
  { min: 250, title: "Veteran" },
  { min: 365, title: "Master" },
  { min: 500, title: "Legend" },
] as const;

export type LevelInfo = {
  level: number;
  title: string;
  /** Total clean days the next level needs, or null at the top level. */
  nextAt: number | null;
  /** 0..1 of the way from this level to the next. */
  progress: number;
};

export function levelFor(totalClean: number): LevelInfo {
  let index = 0;
  LEVELS.forEach((level, i) => {
    if (totalClean >= level.min) index = i;
  });
  const current = LEVELS[index] ?? LEVELS[0];
  const next = LEVELS[index + 1];
  return {
    level: index + 1,
    title: current.title,
    nextAt: next ? next.min : null,
    progress: next ? (totalClean - current.min) / (next.min - current.min) : 1,
  };
}

export const BADGE_DAYS = [3, 7, 14, 30, 60, 90] as const;

/** A badge is earned once the best streak has reached its number of days. */
export function earnedBadges(bestStreak: number): number[] {
  return BADGE_DAYS.filter((days) => bestStreak >= days);
}

/**
 * The day a badge was first earned: the day a run of clean days first reached `target` days.
 * Null while no run has reached it. It follows the day map, so editing past days moves it.
 */
export function badgeEarnedOn(days: DayMap, target: number, todayKey: string): string | null {
  const keys = Object.keys(days)
    .filter((key) => key <= todayKey && days[key] === "clean")
    .sort();
  let run = 0;
  let previous: string | null = null;
  for (const key of keys) {
    run = previous !== null && addDays(previous, 1) === key ? run + 1 : 1;
    previous = key;
    if (run >= target) return key;
  }
  return null;
}

export const GOAL_PRESETS = [7, 30, 90] as const;
export const MAX_GOAL = 3650;

export function isValidGoal(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= MAX_GOAL;
}

export type GoalProgress = { done: boolean; fraction: number; remaining: number };

export function goalProgress(currentStreak: number, target: number): GoalProgress {
  const done = currentStreak >= target;
  return {
    done,
    fraction: done ? 1 : currentStreak / target,
    remaining: done ? 0 : target - currentStreak,
  };
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** "December 2026" for a month key. */
export function monthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  return `${MONTH_NAMES[(m ?? 1) - 1]} ${y}`;
}

/** "Tuesday 29 December" for a day key, with the year when it is not `todayKey`'s year. */
export function dayLabel(key: string, todayKey: string): string {
  const date = parseKey(key);
  const base = `${WEEKDAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
  return key.slice(0, 4) === todayKey.slice(0, 4) ? base : `${base} ${date.getFullYear()}`;
}

/** "29 December 2026" for a day key. */
export function dateLabel(key: string): string {
  const date = parseKey(key);
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/** Example days for a first launch: about six weeks ending yesterday, with two relapses and a gap. */
export function exampleDays(todayKey: string): Record<string, DayStatus> {
  const days: Record<string, DayStatus> = {};
  for (let back = 41; back >= 1; back--) {
    if (back === 27 || back === 26) continue;
    days[addDays(todayKey, -back)] = back === 34 || back === 19 ? "relapse" : "clean";
  }
  return days;
}
