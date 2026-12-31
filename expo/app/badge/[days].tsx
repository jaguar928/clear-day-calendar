import { useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BadgeCoin } from "@/components/daymark/BadgeCoin";
import { EmptyState } from "@/components/native";
import { ZoomTarget } from "@/components/ui/ZoomLink";
import { badgeFor } from "@/lib/badges";
import { fonts } from "@/lib/fonts";
import { READABLE_WIDTH } from "@/lib/layout";
import { useTracker } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { badgeEarnedOn, computeStats, dateLabel } from "@/lib/tracker";
import { useToday } from "@/lib/use-today";

export default function BadgeScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { days: log } = useTracker();
  const { days } = useLocalSearchParams<{ days: string }>();
  const badge = badgeFor(Number(days));
  const stats = computeStats(log, today);

  if (!badge) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <ZoomTarget />
        <EmptyState title="Badge not found" />
      </View>
    );
  }

  const earned = stats.bestStreak >= badge.days;
  const earnedOn = earned ? badgeEarnedOn(log, badge.days, today) : null;
  const left = badge.days - stats.currentStreak;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{
        flexGrow: 1,
        width: "100%",
        maxWidth: READABLE_WIDTH,
        alignSelf: "center",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingTop: insets.top + 72,
        paddingBottom: insets.bottom + 32,
      }}
    >
      <ZoomTarget style={{ alignItems: "center" }}>
        <BadgeCoin badge={badge} earned={earned} size={264} />
      </ZoomTarget>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 32 }}>
        {earned ? null : <SymbolView {...symbolProps("lock.fill")} size={15} tintColor={c.mutedForeground} />}
        <Text testID="badge-state" style={{ fontSize: 13, fontWeight: "700", letterSpacing: 2.4, textTransform: "uppercase", color: earned ? c.brass : c.mutedForeground }}>
          {earned ? "Earned" : "Locked"}
        </Text>
      </View>
      <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 41, letterSpacing: -0.5, color: c.foreground, marginTop: 8 }}>
        {badge.name}
      </Text>
      <Text testID="badge-line" style={{ fontSize: 17, lineHeight: 22, color: c.mutedForeground, marginTop: 8, textAlign: "center" }}>
        {earned
          ? `You reached a ${badge.days}-day streak.`
          : `Unlocks at a ${badge.days}-day streak.\n${left} ${left === 1 ? "day" : "days"} to go.`}
      </Text>
      {earnedOn ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 }}>
          <SymbolView {...symbolProps("calendar")} size={17} tintColor={c.brass} />
          <Text testID="badge-earned-on" style={{ fontSize: 17, lineHeight: 22, fontWeight: "600", color: c.foreground }}>
            Earned on {dateLabel(earnedOn)}
          </Text>
        </View>
      ) : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 20 }}>
        <SymbolView {...symbolProps("arrow.triangle.2.circlepath")} size={15} tintColor={c.mutedForeground} />
        <Text style={{ fontSize: 13, lineHeight: 18, color: c.mutedForeground }}>Drag or tap the badge to turn it over</Text>
      </View>
      <View style={{ flex: 1, minHeight: 48 }} />
      <Text style={{ fontFamily: fonts.display, fontSize: 17, lineHeight: 22, letterSpacing: -0.3, color: c.mutedForeground }}>Daymark</Text>
    </ScrollView>
  );
}
