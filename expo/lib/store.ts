// The log lives on this phone only (AsyncStorage); nothing is sent anywhere.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import {
  computeStats,
  earnedBadges,
  exampleDays,
  isDayKey,
  isValidGoal,
  keyOfDate,
  type DayMap,
  type DayStatus,
} from "./tracker";

const STORAGE_KEY = "daymark.v1";

export type TrackerState = {
  days: DayMap;
  goal: number | null;
  /** Badges whose spotlight was already shown, so each one celebrates only once. */
  celebrated: readonly number[];
  /** True while the days are the example shown on first launch, before the person starts their own log. */
  example: boolean;
};

const EMPTY: TrackerState = { days: {}, goal: null, celebrated: [], example: false };

let state: TrackerState = EMPTY;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function parse(raw: string): TrackerState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    const days: Record<string, DayStatus> = {};
    const rawDays = record.days;
    if (typeof rawDays === "object" && rawDays !== null) {
      for (const [key, value] of Object.entries(rawDays)) {
        if (isDayKey(key) && (value === "clean" || value === "relapse")) days[key] = value;
      }
    }
    const goal = typeof record.goal === "number" && isValidGoal(record.goal) ? record.goal : null;
    const celebrated = Array.isArray(record.celebrated)
      ? record.celebrated.filter((value): value is number => typeof value === "number")
      : [];
    return { days, goal, celebrated, example: record.example === true };
  } catch {
    return null;
  }
}

function firstLaunch(): TrackerState {
  return { days: exampleDays(keyOfDate(new Date())), goal: 30, celebrated: [], example: true };
}

function commit(next: TrackerState) {
  state = next;
  notify();
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
}

// Until storage answers, screens draw with an empty log; a first launch then gets the example days.
AsyncStorage.getItem(STORAGE_KEY)
  .then((raw) => {
    const stored = raw ? parse(raw) : null;
    if (stored) {
      state = stored;
      notify();
    } else {
      commit(firstLaunch());
    }
  })
  .catch(() => {});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const read = () => state;

export function useTracker(): TrackerState {
  return useSyncExternalStore(subscribe, read, read);
}

/** Sets a day to clean or relapse, or clears it with null. Future days and the example log are refused. */
export function logDay(key: string, status: DayStatus | null, todayKey: string): void {
  if (state.example || !isDayKey(key) || key > todayKey) return;
  const current = state;
  const days: Record<string, DayStatus> = { ...current.days };
  if (status === null) delete days[key];
  else days[key] = status;

  const before = new Set([...current.celebrated, ...earnedBadges(computeStats(current.days, todayKey).bestStreak)]);
  const fresh = earnedBadges(computeStats(days, todayKey).bestStreak).filter((badge) => !before.has(badge));
  const celebrated = fresh.length > 0 ? [...before].sort((a, b) => a - b).concat(fresh) : current.celebrated;
  commit({ ...current, days, celebrated });
  const newest = fresh.at(-1);
  if (newest !== undefined) showSpotlight(newest);
}

export function setGoal(goal: number | null): void {
  if (goal !== null && !isValidGoal(goal)) return;
  commit({ ...state, goal });
}

/** Clears the example days so the person's own log starts empty. */
export function startOwnLog(): void {
  commit(EMPTY);
}

/** Erases every day and the goal, and returns what was there so it can be put back. */
export function eraseAll(): TrackerState {
  const previous = state;
  commit(EMPTY);
  return previous;
}

export function restore(previous: TrackerState): void {
  commit(previous);
}

// The badge currently shown in the spotlight; not saved, it lasts until dismissed.
let spotlight: number | null = null;
const spotlightListeners = new Set<() => void>();

function showSpotlight(days: number | null) {
  spotlight = days;
  spotlightListeners.forEach((listener) => listener());
}

export function dismissSpotlight(): void {
  showSpotlight(null);
}

function subscribeSpotlight(listener: () => void) {
  spotlightListeners.add(listener);
  return () => {
    spotlightListeners.delete(listener);
  };
}
const readSpotlight = () => spotlight;

export function useSpotlight(): number | null {
  return useSyncExternalStore(subscribeSpotlight, readSpotlight, readSpotlight);
}
