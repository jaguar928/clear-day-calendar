// The log lives on this device only (browser storage); nothing is sent to a server.
import { useSyncExternalStore } from "react";
import { toast } from "sonner";

import {
  computeStats,
  earnedBadges,
  isDayKey,
  isValidGoal,
  type DayMap,
  type DayStatus,
} from "./tracker";

const STORAGE_KEY = "daymark.v1";

export type TrackerState = { days: DayMap; goal: number | null };

const EMPTY: TrackerState = { days: {}, goal: null };

let state: TrackerState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): TrackerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return EMPTY;
    const record = parsed as Record<string, unknown>;
    const days: Record<string, DayStatus> = {};
    const rawDays = record["days"];
    if (typeof rawDays === "object" && rawDays !== null) {
      for (const [key, value] of Object.entries(rawDays)) {
        if (isDayKey(key) && (value === "clean" || value === "relapse")) days[key] = value;
      }
    }
    const rawGoal = record["goal"];
    const goal = typeof rawGoal === "number" && isValidGoal(rawGoal) ? rawGoal : null;
    return { days, goal };
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): TrackerState {
  if (!loaded) {
    loaded = true;
    state = read();
  }
  return state;
}

function getServerSnapshot(): TrackerState {
  return EMPTY;
}

function commit(next: TrackerState): boolean {
  let saved = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    saved = false;
  }
  state = next;
  loaded = true;
  listeners.forEach((listener) => listener());
  if (!saved) toast.error("Could not save on this device. Check that storage is not full or blocked.");
  return saved;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    state = read();
    loaded = true;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useTracker(): TrackerState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Sets a day to clean or relapse, or clears it with null. Future days are refused. */
export function logDay(key: string, status: DayStatus | null, todayKey: string): void {
  if (!isDayKey(key) || key > todayKey) return;
  const current = getSnapshot();
  const days: Record<string, DayStatus> = { ...current.days };
  if (status === null) delete days[key];
  else days[key] = status;

  const before = earnedBadges(computeStats(current.days, todayKey).bestStreak);
  const after = earnedBadges(computeStats(days, todayKey).bestStreak);
  if (!commit({ ...current, days })) return;
  const newest = after.filter((badge) => !before.includes(badge)).at(-1);
  if (newest !== undefined) toast.success(`${newest}-day badge earned`);
}

export function setGoal(goal: number | null): void {
  if (goal !== null && !isValidGoal(goal)) return;
  commit({ ...getSnapshot(), goal });
}

export function eraseAll(): void {
  commit(EMPTY);
}
