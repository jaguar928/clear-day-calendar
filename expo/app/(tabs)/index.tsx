import { SymbolView } from "expo-symbols";
import { type ComponentRef, useCallback, useMemo, useRef, useState } from "react";
import { FlatList, type NativeScrollEvent, type NativeSyntheticEvent, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";

import { BadgeArt } from "@/components/daymark/BadgeArt";
import { LogDock } from "@/components/daymark/LogDock";
import { GRID_GAP, GRID_MARGIN, MonthPage } from "@/components/daymark/MonthPage";
import { ZoomLink } from "@/components/ui/ZoomLink";
import { BADGES } from "@/lib/badges";
import { fonts } from "@/lib/fonts";
import { tick } from "@/lib/haptics";
import { READABLE_WIDTH } from "@/lib/layout";
import { tempo } from "@/lib/motion";
import { useTracker } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabScreenPadding } from "@/lib/tab-screen";
import { useThemeColors } from "@/lib/theme";
import { computeStats, monthLabel, monthStats, shiftMonth } from "@/lib/tracker";
import { useToday } from "@/lib/use-today";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
// Ten years back: room for an old paper log.
const MONTHS_BACK = 120;
const GRID_HEIGHT = 306;

export default function CalendarScreen() {
  const c = useThemeColors();
  const padding = useTabScreenPadding();
  const today = useToday();
  const { days, example } = useTracker();
  const { width: windowWidth } = useWindowDimensions();
  const pageWidth = Math.min(windowWidth, READABLE_WIDTH);

  const currentMonth = today.slice(0, 7);
  const months = useMemo(
    () => Array.from({ length: MONTHS_BACK + 1 }, (_, i) => shiftMonth(currentMonth, i - MONTHS_BACK)),
    [currentMonth],
  );
  const last = months.length - 1;
  const [index, setIndex] = useState(last);
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked !== null && picked <= today ? picked : today;
  const pager = useRef<ComponentRef<typeof FlatList<string>>>(null);

  const month = months[Math.min(index, last)] ?? currentMonth;
  const stats = computeStats(days, today);
  const inMonth = monthStats(days, month, today);
  const logged = inMonth.clean + inMonth.relapse;
  const nextBadge = BADGES.find((badge) => stats.bestStreak < badge.days);
  const shownBadge = nextBadge ?? BADGES[BADGES.length - 1];
  const daysLeft = nextBadge ? nextBadge.days - stats.currentStreak : 0;

  const goTo = (to: number) => {
    const clamped = Math.max(0, Math.min(last, to));
    if (clamped === index) return;
    tick();
    pager.current?.scrollToIndex({ index: clamped, animated: true });
    setIndex(clamped);
  };
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const at = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
    if (at !== index && at >= 0 && at <= last) setIndex(at);
  };
  const select = useCallback((key: string) => {
    tick();
    setPicked(key);
  }, []);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        flexGrow: 1,
        width: "100%",
        maxWidth: READABLE_WIDTH,
        alignSelf: "center",
        paddingTop: padding.paddingTop + 8,
        paddingBottom: padding.paddingBottom + 16,
      }}
    >
      {/* The lamp over the case: the felt is a shade lighter where the count and the medal lie. */}
      <LinearGradient
        pointerEvents="none"
        colors={["#16233f", c.background]}
        style={{ position: "absolute", top: -400, left: 0, right: 0, height: 700 }}
      />
      {/* The run so far, with the next medal waiting in grey beside it. */}
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 20 }}>
        <View>
          <Animated.Text
            key={stats.currentStreak}
            testID="current-streak"
            entering={FadeInDown.springify().dampingRatio(1).duration(tempo.press)}
            accessibilityLabel={`Current streak: ${stats.currentStreak} ${stats.currentStreak === 1 ? "day" : "days"}`}
            style={{ fontFamily: fonts.display, fontSize: 96, lineHeight: 112, letterSpacing: -3, color: c.foreground }}
          >
            {stats.currentStreak}
          </Animated.Text>
          <Text style={{ fontSize: 17, lineHeight: 22, fontWeight: "600", color: c.foreground, marginTop: -8 }}>
            {stats.currentStreak === 1 ? "day streak" : "days streak"}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 }}>
            <SymbolView {...symbolProps("trophy.fill")} size={15} tintColor={c.brass} />
            <Text testID="best-streak" style={{ fontSize: 15, lineHeight: 20, color: c.mutedForeground, fontVariant: ["tabular-nums"] }}>
              Best {stats.bestStreak}
            </Text>
          </View>
        </View>
        {shownBadge ? (
          <ZoomLink
            href={{ pathname: "/badge/[days]", params: { days: String(shownBadge.days) } }}
            accessibilityLabel={
              nextBadge ? `Next badge: ${nextBadge.name}, ${daysLeft} ${daysLeft === 1 ? "day" : "days"} to go` : "All badges earned"
            }
            style={{ alignItems: "center", minWidth: 96, marginBottom: 4 }}
          >
            <BadgeArt badge={shownBadge} earned={!nextBadge} size={92} />
            <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: "600", color: c.foreground, marginTop: 4 }}>{shownBadge.name}</Text>
            <Text style={{ fontSize: 13, lineHeight: 18, color: c.mutedForeground, fontVariant: ["tabular-nums"] }}>
              {nextBadge ? `in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}` : "All earned"}
            </Text>
          </ZoomLink>
        ) : null}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 12, marginTop: 32 }}>
        <Text accessibilityRole="header" style={{ flex: 1, fontFamily: fonts.displaySemibold, fontSize: 22, lineHeight: 28, color: c.foreground }}>
          {monthLabel(month)}
        </Text>
        {index !== last ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to this month"
            onPress={() => goTo(last)}
            className="active:opacity-60"
            style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: "center" }}
          >
            <Text style={{ fontSize: 15, fontWeight: "600", color: c.primary }}>Today</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          disabled={index === 0}
          onPress={() => goTo(index - 1)}
          className="active:opacity-60"
          style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
        >
          <SymbolView {...symbolProps("chevron.left")} size={22} tintColor={c.foreground} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          accessibilityState={{ disabled: index === last }}
          disabled={index === last}
          onPress={() => goTo(index + 1)}
          className="active:opacity-60"
          style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", opacity: index === last ? 0.3 : 1 }}
        >
          <SymbolView {...symbolProps("chevron.right")} size={22} tintColor={c.foreground} />
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", gap: GRID_GAP, paddingHorizontal: GRID_MARGIN, marginTop: 4, marginBottom: 8 }}>
        {WEEKDAYS.map((letter, i) => (
          <Text key={i} accessibilityLabel={WEEKDAY_NAMES[i]} style={{ flex: 1, textAlign: "center", fontSize: 13, fontWeight: "600", color: c.mutedForeground }}>
            {letter}
          </Text>
        ))}
      </View>

      <FlatList
        ref={pager}
        data={months}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item}
        initialScrollIndex={last}
        getItemLayout={(_, i) => ({ length: pageWidth, offset: pageWidth * i, index: i })}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
        onScroll={onScroll}
        scrollEventThrottle={16}
        extraData={`${selected}|${today}|${pageWidth}`}
        style={{ height: GRID_HEIGHT, flexGrow: 0 }}
        renderItem={({ item }) => (
          <MonthPage monthKey={item} days={days} todayKey={today} selected={selected} width={pageWidth} height={GRID_HEIGHT} onSelect={select} />
        )}
      />

      <View style={{ flexDirection: "row", alignItems: "baseline", paddingHorizontal: 20, marginTop: 12 }}>
        <Text testID="month-summary" style={{ flex: 1, fontSize: 15, lineHeight: 20, color: c.mutedForeground }}>
          {logged === 0 ? "No days logged this month" : `${inMonth.clean} of ${logged} logged ${logged === 1 ? "day" : "days"} clean`}
        </Text>
        {inMonth.successPct !== null ? (
          <Text testID="month-success" style={{ fontFamily: fonts.displaySemibold, fontSize: 22, lineHeight: 28, color: c.foreground, fontVariant: ["tabular-nums"] }}>
            {inMonth.successPct}%
          </Text>
        ) : null}
      </View>

      <View style={{ paddingHorizontal: GRID_MARGIN, marginTop: 12 }}>
        <LogDock dayKey={selected} status={days[selected]} todayKey={today} example={example} />
      </View>
    </ScrollView>
  );
}
