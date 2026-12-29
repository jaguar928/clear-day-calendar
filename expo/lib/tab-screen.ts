import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/**
 * Padding for the scroll content of a tab screen. iOS insets the scroll view for the status bar and tab bar itself;
 * Android needs the top inset; Quick view needs the top inset and room for its floating tab bar.
 * `header` is true when a native header already takes the top edge.
 */
export function useTabScreenPadding(header = false): { paddingTop: number; paddingBottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { paddingTop: 0, paddingBottom: 0 };
  return { paddingTop: header ? 0 : insets.top, paddingBottom: Platform.OS === "web" ? clearance : 0 };
}
