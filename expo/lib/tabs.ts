import type { AndroidSymbol, SFSymbol } from "expo-symbols";

import { palette } from "./theme";

export type TabInfo = {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
};

// The one list both tab layouts map over.
export const TABS: readonly TabInfo[] = [
  { name: "index", title: "Calendar", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today", web: "calendar_today" },
  { name: "progress", title: "Progress", sf: { default: "rosette", selected: "rosette" }, md: "military_tech", web: "military_tech" },
];

export const accent = palette.dark.primary;
export const accentTint = "#1d4a3d";
