import { LinearGradient } from "expo-linear-gradient";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Line } from "react-native-svg";

import { radius, useThemeColors } from "@/lib/theme";
import type { DayStatus } from "@/lib/tracker";

type Props = {
  dayKey: string;
  day: number;
  label: string;
  status: DayStatus | undefined;
  future: boolean;
  today: boolean;
  selected: boolean;
  height: number;
  onSelect: (key: string) => void;
};

const LIP = 3;

/**
 * One day of the month. Clean is a tile of mint enamel with a lit top edge and a darker lower lip; relapsed is an
 * unfilled blank with a faint cross over the date; not logged is bare felt one step lighter than the ground.
 */
export const DayTile = memo(function DayTile({ dayKey, day, label, status, future, today, selected, height, onSelect }: Props) {
  const c = useThemeColors();
  const clean = status === "clean";
  const relapse = status === "relapse";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled: future }}
      disabled={future}
      onPress={() => onSelect(dayKey)}
      className="active:opacity-70"
      style={{ flex: 1, height, minHeight: 44 }}
    >
      <View
        style={[
          styles.face,
          clean && { backgroundColor: c.cleanLo },
          relapse && { borderWidth: 1, borderColor: c.border },
          !clean && !relapse && !future && { backgroundColor: c.tile },
        ]}
      >
        {clean ? (
          <LinearGradient
            colors={[c.cleanHi, c.clean, c.clean]}
            locations={[0, 0.34, 1]}
            style={[styles.enamel, { bottom: LIP }]}
          />
        ) : null}
        {relapse ? (
          <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none">
            <Line x1="20" y1="20" x2="80" y2="80" stroke={c.relapse} strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <Line x1="80" y1="20" x2="20" y2="80" stroke={c.relapse} strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </Svg>
        ) : null}
        <Text
          allowFontScaling={false}
          style={[
            styles.number,
            { color: clean ? c.primaryForeground : c.mutedForeground, marginBottom: clean ? LIP : 0 },
            clean && styles.numberClean,
            future && { opacity: 0.35 },
          ]}
        >
          {day}
        </Text>
        {today ? <View style={[styles.todayDot, { backgroundColor: clean ? c.primaryForeground : c.brass }]} /> : null}
      </View>
      {selected ? <View pointerEvents="none" style={[styles.ring, { borderColor: c.foreground }]} /> : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  face: { flex: 1, borderRadius: radius.control, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  enamel: { position: "absolute", top: 0, left: 0, right: 0, borderRadius: radius.control },
  number: { fontSize: 16, fontWeight: "500", fontVariant: ["tabular-nums"] },
  numberClean: { fontWeight: "700" },
  todayDot: { position: "absolute", bottom: 7, width: 4, height: 4, borderRadius: 2 },
  ring: { position: "absolute", top: -3, right: -3, bottom: -3, left: -3, borderRadius: radius.control + 3, borderWidth: 2 },
});
