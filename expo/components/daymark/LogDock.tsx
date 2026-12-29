import { CLEAN_MARK, RELAPSE_MARK } from "@/components/daymark/DayTile";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { impact, tick } from "@/lib/haptics";
import { logDay, startOwnLog } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { radius, useThemeColors } from "@/lib/theme";
import { dayLabel, type DayStatus } from "@/lib/tracker";

type Props = { dayKey: string; status: DayStatus | undefined; todayKey: string; example: boolean };

/** The log control under the month: names the picked day and sets it clean, relapsed or back to not logged. */
export function LogDock({ dayKey, status, todayKey, example }: Props) {
  const c = useThemeColors();
  const isToday = dayKey === todayKey;
  const set = (next: DayStatus | null) => {
    if (next === status || (next === null && status === undefined)) return;
    if (next === null) tick();
    else impact();
    logDay(dayKey, next, todayKey);
  };

  if (example) {
    return (
      <View style={[dock, { backgroundColor: c.card, borderColor: "rgba(255,255,255,0.09)" }]}>
        <Text style={{ fontSize: 15, lineHeight: 20, color: c.mutedForeground }}>These are example days.</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            impact();
            startOwnLog();
          }}
          className="active:opacity-80"
          style={[action, { backgroundColor: c.primary }]}
        >
          <Text style={{ fontSize: 17, fontWeight: "600", color: c.primaryForeground }}>Start my own log</Text>
        </Pressable>
      </View>
    );
  }

  const clean = status === "clean";
  const relapse = status === "relapse";
  return (
    <View style={[dock, { backgroundColor: c.card, borderColor: "rgba(255,255,255,0.09)" }]}>
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 44 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 17, lineHeight: 22, fontWeight: "600", color: c.foreground }}>
            {isToday ? "Today" : dayLabel(dayKey, todayKey)}
          </Text>
          <Text testID="dock-status" style={{ fontSize: 13, lineHeight: 18, color: c.mutedForeground }}>
            {clean ? "Set as clean" : relapse ? "Set as relapsed" : "Not logged yet"}
          </Text>
        </View>
        {status !== undefined ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear this day"
            onPress={() => set(null)}
            className="active:opacity-60"
            style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
          >
            <SymbolView {...symbolProps("arrow.uturn.backward")} size={22} tintColor={c.mutedForeground} />
          </Pressable>
        ) : null}
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Relapsed"
          accessibilityState={{ selected: relapse }}
          onPress={() => set("relapse")}
          className="active:opacity-80"
          style={[action, { flex: 1, backgroundColor: c.secondary }, relapse && { borderWidth: 1.5, borderColor: c.relapse }]}
        >
          <Text allowFontScaling={false} accessible={false} style={{ fontSize: 17 }}>{RELAPSE_MARK}</Text>
          <Text style={{ fontSize: 17, fontWeight: "600", color: relapse ? c.relapse : c.foreground }}>Relapsed</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clean"
          accessibilityState={{ selected: clean }}
          onPress={() => set("clean")}
          className="active:opacity-80"
          style={[action, { flex: 1.4, backgroundColor: c.primary }, clean && { borderBottomWidth: 3, borderBottomColor: c.cleanLo }]}
        >
          <Text allowFontScaling={false} accessible={false} style={{ fontSize: 17 }}>{CLEAN_MARK}</Text>
          <Text style={{ fontSize: 17, fontWeight: "700", color: c.primaryForeground }}>{clean ? "Clean day" : "Clean"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const dock = { borderRadius: radius.hero, borderWidth: 1, padding: 16, gap: 12 } as const;
const action = {
  minHeight: 52,
  borderRadius: radius.control,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
} as const;
