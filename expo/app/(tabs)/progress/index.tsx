import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";

import { BadgeArt } from "@/components/daymark/BadgeArt";
import { HeaderActions, Meter, ProgressRing } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ZoomLink } from "@/components/ui/ZoomLink";
import { BADGES } from "@/lib/badges";
import { fonts } from "@/lib/fonts";
import { tick } from "@/lib/haptics";
import { READABLE_WIDTH } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { eraseAll, restore, setGoal, useTracker } from "@/lib/store";
import { useTabScreenPadding } from "@/lib/tab-screen";
import { hairline, useThemeColors } from "@/lib/theme";
import { computeStats, GOAL_PRESETS, goalProgress, isValidGoal, levelFor, MAX_GOAL } from "@/lib/tracker";
import { useToday } from "@/lib/use-today";

export default function ProgressScreen() {
  const c = useThemeColors();
  const padding = useTabScreenPadding(true);
  const toast = useToast();
  const today = useToday();
  const { days, goal, example } = useTracker();
  const { width: windowWidth } = useWindowDimensions();
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState("");

  const stats = computeStats(days, today);
  const level = levelFor(stats.totalClean);
  const progress = goal === null ? null : goalProgress(stats.currentStreak, goal);
  const isPreset = goal !== null && GOAL_PRESETS.some((preset) => preset === goal);
  const customNumber = Number(customValue.trim());
  const customValid = customValue.trim() !== "" && isValidGoal(customNumber);
  const columnWidth = (Math.min(windowWidth, READABLE_WIDTH) - 40 - 24) / 3;

  const pick = (value: number) => {
    tick();
    setGoal(value);
    setCustomOpen(false);
  };
  const submitCustom = () => {
    if (!customValid) return;
    pick(customNumber);
    setCustomValue("");
  };
  const erase = () => {
    const previous = eraseAll();
    toast.show({ message: "Everything erased", action: { label: "Undo", onPress: () => restore(previous) } });
  };

  const figures: { label: string; value: string; id: string }[] = [
    { label: "Best streak", value: `${stats.bestStreak} ${stats.bestStreak === 1 ? "day" : "days"}`, id: "stat-best" },
    { label: "Total clean days", value: String(stats.totalClean), id: "stat-clean" },
    { label: "Relapsed days", value: String(stats.totalRelapse), id: "stat-relapse" },
    { label: "Success, all time", value: stats.successPct === null ? "No days yet" : `${stats.successPct}%`, id: "stat-success" },
  ];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <HeaderActions
        actions={[
          {
            icon: "ellipsis.circle",
            label: "More",
            menu: [
              ...(goal !== null ? [{ label: "Remove goal", icon: "xmark" as const, onPress: () => setGoal(null) }] : []),
              { label: "Erase all data", icon: "trash" as const, destructive: true, onPress: erase },
            ],
          },
        ]}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        {...keyboardScrollProps}
        contentContainerStyle={{
          width: "100%",
          maxWidth: READABLE_WIDTH,
          alignSelf: "center",
          paddingHorizontal: 20,
          paddingTop: padding.paddingTop + 16,
          paddingBottom: padding.paddingBottom + 32,
        }}
      >
        {/* Goal */}
        <View style={{ alignItems: "center" }}>
          <ProgressRing
            size={208}
            stroke={16}
            progress={progress ? progress.fraction : 0}
            label={goal === null ? undefined : String(Math.min(stats.currentStreak, goal))}
            caption={goal === null ? undefined : `of ${goal} days`}
            next={goal === null ? "Pick a goal below" : "Log a clean day to start"}
            accessibilityLabel="Goal"
          />
          <Text testID="goal-message" style={{ fontSize: 17, lineHeight: 22, color: c.foreground, marginTop: 16, textAlign: "center" }}>
            {progress === null
              ? "A goal is a streak length to aim for."
              : progress.done
                ? "Goal reached. Pick a bigger one."
                : `${progress.remaining} ${progress.remaining === 1 ? "day" : "days"} to go`}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 12 }}>
            {GOAL_PRESETS.map((preset) => (
              <Chip key={preset} label={`${preset} days`} selected={goal === preset} onPress={() => pick(preset)} />
            ))}
            <Chip
              label={goal !== null && !isPreset ? `${goal} days` : "Custom"}
              selected={goal !== null && !isPreset}
              onPress={() => setCustomOpen((open) => !open)}
            />
          </View>
          {customOpen ? (
            <View style={{ flexDirection: "row", gap: 8, marginTop: 12, alignSelf: "stretch" }}>
              <Input
                accessibilityLabel="Custom goal in days"
                className="flex-1"
                keyboardType="number-pad"
                returnKeyType="done"
                placeholder={`Days, 1 to ${MAX_GOAL}`}
                value={customValue}
                onChangeText={(text) => setCustomValue(text.replace(/[^0-9]/g, ""))}
                onSubmitEditing={submitCustom}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !customValid }}
                disabled={!customValid}
                onPress={submitCustom}
                className="active:opacity-80"
                style={{ minHeight: 44, minWidth: 96, paddingHorizontal: 16, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: c.primary, opacity: customValid ? 1 : 0.4 }}
              >
                <Text style={{ fontSize: 17, fontWeight: "600", color: c.primaryForeground }}>Set goal</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {/* Level */}
        <SectionTitle>Level</SectionTitle>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
          <Text testID="level-number" style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 41, color: c.primary, fontVariant: ["tabular-nums"] }}>
            {level.level}
          </Text>
          <Text style={{ fontSize: 17, lineHeight: 22, fontWeight: "600", color: c.foreground }}>{level.title}</Text>
        </View>
        <Meter
          bare
          kind="capacity"
          label="Progress to the next level"
          value={level.progress}
          valueText={level.nextAt === null ? "Top level" : `${stats.totalClean} of ${level.nextAt} clean days`}
        />
        <Text style={{ fontSize: 15, lineHeight: 20, color: c.mutedForeground, marginTop: 8 }}>
          {level.nextAt === null
            ? `${stats.totalClean} clean days. Top level reached.`
            : `${stats.totalClean} of ${level.nextAt} clean days to level ${level.level + 1}. A relapse never takes a level away.`}
        </Text>

        {/* Numbers */}
        <SectionTitle>Numbers</SectionTitle>
        <View>
          {figures.map((figure, i) => (
            <View key={figure.id}>
              {i > 0 ? <View style={{ height: hairline, backgroundColor: c.border }} /> : null}
              <View style={{ flexDirection: "row", alignItems: "center", minHeight: 48 }}>
                <Text style={{ flex: 1, fontSize: 17, lineHeight: 22, color: c.foreground }}>{figure.label}</Text>
                <Text testID={figure.id} style={{ fontSize: 17, lineHeight: 22, fontWeight: "600", color: c.foreground, fontVariant: ["tabular-nums"] }}>
                  {figure.value}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <Text style={{ fontSize: 13, lineHeight: 18, color: c.mutedForeground, marginTop: 8 }}>
          Days you have not logged count as neither clean nor relapsed. A gap ends a streak until you fill it in.
        </Text>

        {/* Badges */}
        <SectionTitle>Badges</SectionTitle>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, rowGap: 16 }}>
          {BADGES.map((badge) => {
            const earned = stats.bestStreak >= badge.days;
            return (
              <ZoomLink
                key={badge.days}
                href={{ pathname: "/badge/[days]", params: { days: String(badge.days) } }}
                accessibilityLabel={`${badge.name}, ${badge.days}-day streak badge, ${earned ? "earned" : "locked"}`}
                style={{ width: columnWidth, alignItems: "center" }}
              >
                <BadgeArt badge={badge} earned={earned} size={Math.min(columnWidth, 112)} />
                <Text style={{ fontSize: 15, lineHeight: 20, fontWeight: "600", color: earned ? c.foreground : c.mutedForeground, marginTop: 8 }}>
                  {badge.name}
                </Text>
                <Text style={{ fontSize: 13, lineHeight: 18, color: c.mutedForeground }}>{badge.days} days</Text>
              </ZoomLink>
            );
          })}
        </View>

        <View style={{ alignItems: "center", marginTop: 48 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, color: c.mutedForeground }}>Daymark</Text>
          <Text style={{ fontSize: 13, lineHeight: 18, color: c.mutedForeground, marginTop: 4, textAlign: "center" }}>
            {example ? "Showing example days until you start your own log." : "Your log is kept only on this phone."}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SectionTitle({ children }: { children: string }) {
  const c = useThemeColors();
  return (
    <Text accessibilityRole="header" style={{ fontFamily: fonts.displaySemibold, fontSize: 22, lineHeight: 28, color: c.foreground, marginTop: 32, marginBottom: 12 }}>
      {children}
    </Text>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className="active:opacity-80"
      style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: selected ? c.primary : c.secondary }}
    >
      <Text style={{ fontSize: 15, fontWeight: "600", color: selected ? c.primaryForeground : c.foreground, fontVariant: ["tabular-nums"] }}>{label}</Text>
    </Pressable>
  );
}
