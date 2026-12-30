import { type ReactNode, useState } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import type { BadgeInfo } from "@/lib/badges";
import { tick } from "@/lib/haptics";
import { project, useReduceMotion } from "@/lib/motion";

type Props = { badge: BadgeInfo; earned: boolean; size: number };

const PERSPECTIVE = 900;
const SETTLE = { dampingRatio: 1, duration: 520 };

/**
 * The medal as an object in the hand: a drag across it turns it about its upright axis and it follows the finger,
 * a tap turns it over. The outward face carries the colour (grey while locked); the inward face is bare metal.
 */
export function BadgeCoin({ badge, earned, size }: Props) {
  const reduceMotion = useReduceMotion();
  const [showingBack, setShowingBack] = useState(false);
  const turn = useSharedValue(0);
  const target = useSharedValue(0);
  // The face a drag began on, which bounds it to one turn, and the angle it picked the medal up at.
  const home = useSharedValue(0);
  const grab = useSharedValue(0);
  const degreesPerPoint = 180 / size;

  const settled = (odd: boolean) => {
    setShowingBack(odd);
    // Quick view has no queued announcement; the label on the medal changes there instead.
    if (Platform.OS !== "web") AccessibilityInfo.announceForAccessibilityWithOptions(odd ? "Back of the badge" : "Front of the badge", { queue: true });
  };

  const goTo = (next: number, velocity: number) => {
    "worklet";
    const changed = Math.round(next / 180) !== Math.round(target.value / 180);
    target.value = next;
    turn.value = reduceMotion ? next : withSpring(next, { ...SETTLE, velocity });
    if (changed) scheduleOnRN(settled, Math.abs(Math.round(next / 180)) % 2 === 1);
  };

  const flip = () => {
    "worklet";
    // A tap mid-flight sends the medal back to the face it left, instead of queueing another turn.
    const inFlight = Math.abs(turn.value - target.value) > 1;
    goTo(inFlight ? target.value - 180 * Math.sign(target.value - turn.value) : target.value + 180, 0);
  };

  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-12, 12],
    onBegin: () => {
      "worklet";
      cancelAnimation(turn);
      home.value = Math.round(turn.value / 180) * 180;
      grab.value = turn.value;
    },
    onUpdate: (e) => {
      "worklet";
      if (reduceMotion) return;
      turn.value = grab.value + e.translationX * degreesPerPoint;
    },
    onDeactivate: (e) => {
      "worklet";
      if (reduceMotion) {
        if (Math.abs(e.translationX) > 40 || Math.abs(e.velocityX) > 400) flip();
        return;
      }
      // A flick carries the medal on, at most one face from where the drag began, and it always comes to rest flat.
      const reach = (project(e.velocityX) / size) * 180;
      const landing = Math.round((turn.value + reach) / 180) * 180;
      goTo(Math.max(home.value - 180, Math.min(home.value + 180, landing)), e.velocityX * degreesPerPoint);
    },
  });
  const tap = useTapGesture({
    maxDistance: 10,
    onActivate: () => {
      "worklet";
      flip();
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  // One tick as the other face comes up, whether a tap or a drag turned it.
  useAnimatedReaction(
    () => Math.round(turn.value / 180),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(tick);
    },
  );

  return (
    <GestureDetector gesture={gesture}>
      <View
        testID="badge-coin"
        style={{ width: size, height: size }}
        accessible
        accessibilityRole="button"
        accessibilityLabel={showingBack ? `${badge.name} badge, back` : `${badge.name} badge, front`}
        accessibilityHint="Double-tap to turn over."
        onAccessibilityTap={() => scheduleOnUI(flip)}
      >
        <Face turn={turn} offset={0}>
          <Image source={earned ? badge.art : badge.lockedArt} contentFit="contain" accessible={false} style={[styles.art, !earned && { opacity: 0.8 }]} />
        </Face>
        <Face turn={turn} offset={180}>
          <Image source={badge.backArt} contentFit="contain" accessible={false} style={[styles.art, !earned && { opacity: 0.8 }]} />
        </Face>
      </View>
    </GestureDetector>
  );
}

// The back is pre-rotated 180 degrees; each face also hides past edge-on, for renderers that ignore backfaceVisibility.
function Face({ turn, offset, children }: { turn: SharedValue<number>; offset: number; children: ReactNode }) {
  const style = useAnimatedStyle(() => {
    const angle = turn.value + offset;
    return {
      opacity: Math.cos((angle * Math.PI) / 180) > 0 ? 1 : 0,
      // Perspective has to come first, or the turn has no depth.
      transform: [{ perspective: PERSPECTIVE }, { rotateY: `${angle}deg` }],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.face, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  face: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backfaceVisibility: "hidden" },
  art: { width: "100%", height: "100%" },
});
