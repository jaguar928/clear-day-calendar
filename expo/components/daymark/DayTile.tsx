import { LinearGradient } from "expo-linear-gradient";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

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

/** The marks on logged days, asked for by the owner; the only emoji in the app. */
export const RELAPSE_MARK = "\u{1F4A6}";
export const CLEAN_MARK = "\u{1F6E1}\u{FE0F}";

/**
 * One day of the month. Clean is a tile of softened green enamel with a lit top edge and a darker lower lip; relapsed
 * is a soft red tile. Both carry their mark with the date in the corner; not logged is bare felt one step lighter than the ground.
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
          relapse && { backgroundColor: c.relapseTile, borderWidth: 1, borderColor: c.relapseEdge },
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
        {clean || relapse ? (
          <Text allowFontScaling={false} accessible={false} style={[styles.mark, clean && { marginBottom: LIP }]}>
            {clean ? CLEAN_MARK : RELAPSE_MARK}
          </Text>
        ) : null}
        <Text
          allowFontScaling={false}
          style={[
            styles.number,
            { color: clean ? c.foreground : relapse ? c.relapseInk : c.mutedForeground },
            (clean || relapse) && styles.numberCorner,
            future && { opacity: 0.35 },
          ]}
        >
          {day}
        </Text>
        {today ? <View style={[styles.todayDot, { backgroundColor: clean ? c.foreground : c.brass }]} /> : null}
      </View>
      {selected ? <View pointerEvents="none" style={[styles.ring, { borderColor: c.foreground }]} /> : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  face: { flex: 1, borderRadius: radius.control, overflow: "hidden", alignItems: "center", justifyContent: "center" },
  enamel: { position: "absolute", top: 0, left: 0, right: 0, borderRadius: radius.control },
  number: { fontSize: 16, fontWeight: "500", fontVariant: ["tabular-nums"] },
  numberCorner: { position: "absolute", top: 4, left: 6, fontSize: 11, fontWeight: "600" },
  mark: { fontSize: 20, lineHeight: 26, opacity: 0.85, marginTop: 6 },
  todayDot: { position: "absolute", bottom: 7, width: 4, height: 4, borderRadius: 2 },
  ring: { position: "absolute", top: -3, right: -3, bottom: -3, left: -3, borderRadius: radius.control + 3, borderWidth: 2 },
});
