import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from "react-native-svg";

import { badgeFor, type BadgeInfo } from "@/lib/badges";
import { fonts } from "@/lib/fonts";
import { success } from "@/lib/haptics";
import { tempo, useReduceMotion } from "@/lib/motion";
import { dismissSpotlight, useSpotlight } from "@/lib/store";
import { radius, useThemeColors } from "@/lib/theme";

const ART = 232;
const RAYS = 420;
const COLOUR_AT = 750;

// Twelve wedges round the medal, cut once.
const wedges = Array.from({ length: 12 }, (_, i) => {
  const a0 = ((i * 30 - 6) * Math.PI) / 180;
  const a1 = ((i * 30 + 6) * Math.PI) / 180;
  const r = RAYS / 2;
  return `M ${r} ${r} L ${r + r * Math.cos(a0)} ${r + r * Math.sin(a0)} L ${r + r * Math.cos(a1)} ${r + r * Math.sin(a1)} Z`;
}).join(" ");

/** Mounted once in the root layout: the full-screen moment when a badge is earned. */
export function BadgeSpotlight() {
  const days = useSpotlight();
  const badge = days === null ? undefined : badgeFor(days);
  if (!badge) return null;
  return <Spotlight key={badge.days} badge={badge} />;
}

function Spotlight({ badge }: { badge: BadgeInfo }) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduce = useReduceMotion();

  const veil = useSharedValue(reduce ? 1 : 0);
  const scale = useSharedValue(reduce ? 1 : 0.55);
  const colour = useSharedValue(reduce ? 1 : 0);
  const rays = useSharedValue(reduce ? 1 : 0);
  const spin = useSharedValue(0);
  const words = useSharedValue(reduce ? 1 : 0);

  useEffect(() => {
    const haptic = setTimeout(success, reduce ? 0 : COLOUR_AT);
    if (!reduce) {
      veil.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
      // The grey medal is set down first, then takes its colour with a small swell.
      scale.value = withSpring(1, { dampingRatio: 1, duration: tempo.screen }, () => {
        "worklet";
        scale.value = withDelay(120, withSpring(1.08, { dampingRatio: 1, duration: tempo.press }, () => {
          "worklet";
          scale.value = withSpring(1, { dampingRatio: 0.8, duration: tempo.card });
        }));
      });
      colour.value = withDelay(COLOUR_AT, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }));
      rays.value = withDelay(COLOUR_AT + 120, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
      spin.value = withRepeat(withTiming(360, { duration: 40000, easing: Easing.linear }), -1);
      words.value = withDelay(COLOUR_AT + 260, withSpring(1, { dampingRatio: 1, duration: tempo.card }));
    }
    return () => {
      clearTimeout(haptic);
      cancelAnimation(spin);
    };
  }, [reduce, veil, scale, colour, rays, spin, words]);

  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }));
  const medalStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colourStyle = useAnimatedStyle(() => ({ opacity: colour.value }));
  const raysStyle = useAnimatedStyle(() => ({ opacity: rays.value, transform: [{ rotate: `${spin.value}deg` }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: rays.value }));
  const wordsStyle = useAnimatedStyle(() => ({ opacity: words.value, transform: [{ translateY: (1 - words.value) * 14 }] }));

  return (
    <Animated.View
      testID="badge-spotlight"
      accessibilityViewIsModal
      style={[StyleSheet.absoluteFill, styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }, veilStyle]}
    >
      <View style={[StyleSheet.absoluteFill, { backgroundColor: c.background, opacity: 0.96 }]} />
      {/* The lamp over the case: one pool of warm light where the medal lies. */}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="lamp" cx={width / 2} cy={height * 0.4} r={Math.max(width, 420) * 0.72} gradientUnits="userSpaceOnUse">
            <Stop offset={0} stopColor={c.brass} stopOpacity={0.2} />
            <Stop offset={0.55} stopColor={c.brass} stopOpacity={0.06} />
            <Stop offset={1} stopColor={c.brass} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill="url(#lamp)" />
      </Svg>

      <View style={styles.stage}>
        <Animated.View pointerEvents="none" style={[styles.rays, raysStyle]}>
          <Svg width={RAYS} height={RAYS}>
            <Defs>
              <RadialGradient id="ray" cx={RAYS / 2} cy={RAYS / 2} r={RAYS / 2} gradientUnits="userSpaceOnUse">
                <Stop offset={0.25} stopColor={c.brass} stopOpacity={0.34} />
                <Stop offset={1} stopColor={c.brass} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Path d={wedges} fill="url(#ray)" />
          </Svg>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.rays, glowStyle]}>
          <Svg width={RAYS} height={RAYS}>
            <Defs>
              <RadialGradient id="glow" cx={RAYS / 2} cy={RAYS / 2} r={RAYS / 2} gradientUnits="userSpaceOnUse">
                <Stop offset={0.2} stopColor={c.brass} stopOpacity={0.42} />
                <Stop offset={0.7} stopColor={c.brass} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={RAYS / 2} cy={RAYS / 2} r={RAYS / 2} fill="url(#glow)" />
          </Svg>
        </Animated.View>
        <Animated.View style={[{ width: ART, height: ART }, medalStyle]}>
          <Image source={badge.lockedArt} contentFit="contain" style={StyleSheet.absoluteFill} accessible={false} />
          <Animated.View style={[StyleSheet.absoluteFill, colourStyle]}>
            <Image source={badge.art} contentFit="contain" style={StyleSheet.absoluteFill} accessible={false} />
          </Animated.View>
        </Animated.View>
      </View>

      <Animated.View style={[styles.words, wordsStyle]}>
        <Text style={[styles.eyebrow, { color: c.brass }]}>Badge unlocked</Text>
        <Text accessibilityRole="header" style={[styles.name, { color: c.foreground }]}>
          {badge.name}
        </Text>
        <Text style={[styles.line, { color: c.mutedForeground }]}>You reached a {badge.days}-day streak.</Text>
        <Pressable
          accessibilityRole="button"
          onPress={dismissSpotlight}
          className="active:opacity-80"
          style={[styles.button, { backgroundColor: c.primary }]}
        >
          <Text style={{ fontSize: 17, fontWeight: "700", color: c.primaryForeground }}>Continue</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", zIndex: 50 },
  stage: { width: ART, height: ART, alignItems: "center", justifyContent: "center" },
  rays: { position: "absolute", width: RAYS, height: RAYS, top: (ART - RAYS) / 2, left: (ART - RAYS) / 2 },
  words: { alignItems: "center", marginTop: 32, paddingHorizontal: 20, alignSelf: "stretch" },
  eyebrow: { fontSize: 13, fontWeight: "700", letterSpacing: 2.4, textTransform: "uppercase" },
  name: { fontFamily: fonts.display, fontSize: 34, lineHeight: 41, letterSpacing: -0.5, marginTop: 8 },
  line: { fontSize: 17, lineHeight: 22, marginTop: 4, textAlign: "center" },
  button: { minHeight: 52, minWidth: 200, borderRadius: radius.control, alignItems: "center", justifyContent: "center", marginTop: 32, paddingHorizontal: 32 },
});
