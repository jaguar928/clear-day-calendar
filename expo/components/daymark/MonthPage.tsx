import { memo } from "react";
import { View } from "react-native";

import { MONTH_NAMES, monthCells, parseKey, type DayMap } from "@/lib/tracker";

import { DayTile } from "./DayTile";

export const GRID_GAP = 6;
export const GRID_MARGIN = 16;

type Props = {
  monthKey: string;
  days: DayMap;
  todayKey: string;
  selected: string;
  width: number;
  height: number;
  onSelect: (key: string) => void;
};

function label(key: string, status: string | undefined, future: boolean, today: boolean): string {
  const date = parseKey(key);
  const state = future ? "not yet" : status === "clean" ? "clean" : status === "relapse" ? "relapsed" : "not logged";
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}, ${state}${today ? ", today" : ""}`;
}

/** One month of the pager: Monday-first weeks that share the pager's fixed height. */
export const MonthPage = memo(function MonthPage({ monthKey, days, todayKey, selected, width, height, onSelect }: Props) {
  const cells = monthCells(monthKey);
  const weeks = cells.length / 7;
  const cellHeight = Math.floor((height - GRID_GAP * (weeks - 1)) / weeks);
  return (
    <View style={{ width, height, paddingHorizontal: GRID_MARGIN, gap: GRID_GAP }}>
      {Array.from({ length: weeks }, (_, week) => (
        <View key={week} style={{ flexDirection: "row", gap: GRID_GAP }}>
          {cells.slice(week * 7, week * 7 + 7).map((cell, i) => {
            if (!cell) return <View key={`blank-${i}`} style={{ flex: 1 }} />;
            const future = cell.key > todayKey;
            const today = cell.key === todayKey;
            const status = days[cell.key];
            return (
              <DayTile
                key={cell.key}
                dayKey={cell.key}
                day={cell.day}
                label={label(cell.key, status, future, today)}
                status={status}
                future={future}
                today={today}
                selected={cell.key === selected}
                height={cellHeight}
                onSelect={onSelect}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
});
