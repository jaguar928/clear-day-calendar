import { describe, expect, it } from "bun:test";

import {
  exampleDays,
  computeStats,
  badgeEarnedOn,
  dateLabel,
  earnedBadges,
  goalProgress,
  levelFor,
  monthCells,
  monthStats,
  type DayStatus,
} from "./tracker";

function range(from: number, to: number, month: string, status: DayStatus) {
  const days: Record<string, DayStatus> = {};
  for (let d = from; d <= to; d++) days[`${month}-${String(d).padStart(2, "0")}`] = status;
  return days;
}

describe("streaks", () => {
  it("counts the run ending yesterday while today is not logged", () => {
    const days = range(10, 14, "2026-12", "clean");
    expect(computeStats(days, "2026-12-15").currentStreak).toBe(5);
  });

  it("resets the current streak on a relapse but keeps the best streak", () => {
    const days = { ...range(1, 9, "2026-12", "clean"), "2026-12-10": "relapse" as const };
    const stats = computeStats(days, "2026-12-10");
    expect(stats.currentStreak).toBe(0);
    expect(stats.bestStreak).toBe(9);
  });

  it("recalculates when a past day is edited", () => {
    const days = { ...range(1, 4, "2026-12", "clean"), ...range(6, 10, "2026-12", "clean") };
    expect(computeStats(days, "2026-12-10").bestStreak).toBe(5);
    const filled = { ...days, "2026-12-05": "clean" as const };
    const stats = computeStats(filled, "2026-12-10");
    expect(stats.bestStreak).toBe(10);
    expect(stats.currentStreak).toBe(10);
  });

  it("continues a streak across a month and a year boundary", () => {
    const days = { ...range(30, 31, "2026-12", "clean"), ...range(1, 2, "2027-01", "clean") };
    expect(computeStats(days, "2027-01-02").currentStreak).toBe(4);
  });
});

describe("unlogged days", () => {
  it("count as neither clean nor relapsed", () => {
    const days = { ...range(1, 6, "2026-12", "clean"), ...range(10, 11, "2026-12", "relapse") };
    const stats = computeStats(days, "2026-12-20");
    expect(stats.totalClean).toBe(6);
    expect(stats.totalRelapse).toBe(2);
    expect(stats.successPct).toBe(75);
    expect(monthStats(days, "2026-12", "2026-12-20")).toEqual({ clean: 6, relapse: 2, successPct: 75 });
  });

  it("give no percentage when nothing is logged", () => {
    expect(computeStats({}, "2026-12-20").successPct).toBeNull();
    expect(monthStats({}, "2026-11", "2026-12-20").successPct).toBeNull();
  });
});

describe("levels, badges and goals", () => {
  it("bases the level on total clean days, so a relapse does not lower it", () => {
    const clean = range(1, 20, "2026-11", "clean");
    const before = levelFor(computeStats(clean, "2026-11-20").totalClean).level;
    const relapsed = { ...clean, "2026-11-21": "relapse" as const };
    expect(levelFor(computeStats(relapsed, "2026-11-21").totalClean).level).toBe(before);
    expect(before).toBe(3);
  });

  it("awards badges at 3, 7, 14, 30, 60 and 90 days", () => {
    expect(earnedBadges(2)).toEqual([]);
    expect(earnedBadges(14)).toEqual([3, 7, 14]);
    expect(earnedBadges(90)).toEqual([3, 7, 14, 30, 60, 90]);
  });

  it("tracks a goal against the current streak", () => {
    expect(goalProgress(3, 7)).toEqual({ done: false, fraction: 3 / 7, remaining: 4 });
    expect(goalProgress(45, 30)).toEqual({ done: true, fraction: 1, remaining: 0 });
  });
});

describe("calendar", () => {
  it("lays December 2026 out in Monday-first weeks", () => {
    const cells = monthCells("2026-12");
    expect(cells.length).toBe(35);
    expect(cells[0]).toBeNull();
    expect(cells[1]).toEqual({ key: "2026-12-01", day: 1 });
    expect(cells.filter(Boolean).length).toBe(31);
  });
});

describe("example days", () => {
  it("end yesterday with an 18-day run, so today is still open to log", () => {
    const stats = computeStats(exampleDays("2026-12-29"), "2026-12-29");
    expect(stats.currentStreak).toBe(18);
    expect(stats.totalRelapse).toBe(2);
  });
});

describe("badge earned date", () => {
  const log = {
    "2026-12-01": "clean",
    "2026-12-02": "clean",
    "2026-12-03": "relapse",
    "2026-12-04": "clean",
    "2026-12-05": "clean",
    "2026-12-06": "clean",
    "2026-12-07": "clean",
    "2026-12-09": "clean",
  } as const;

  it("is the day the streak first reached the badge's number of days", () => {
    expect(badgeEarnedOn(log, 3, "2026-12-31")).toBe("2026-12-06");
    expect(dateLabel("2026-12-06")).toBe("6 December 2026");
  });

  it("is null while no streak has reached it", () => {
    expect(badgeEarnedOn(log, 7, "2026-12-31")).toBeNull();
  });

  it("moves when a past day is edited", () => {
    expect(badgeEarnedOn({ ...log, "2026-12-03": "clean" }, 3, "2026-12-31")).toBe("2026-12-03");
    expect(badgeEarnedOn({ ...log, "2026-12-03": "clean", "2026-12-08": "clean" }, 7, "2026-12-31")).toBe("2026-12-07");
  });
});
