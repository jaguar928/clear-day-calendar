import { Stack } from "expo-router";
import { Platform } from "react-native";

import { platformStackOptions } from "@/components/native";
import { useThemeColors } from "@/lib/theme";

export default function ProgressLayout() {
  const c = useThemeColors();
  return (
    <Stack
      screenOptions={{
        ...platformStackOptions,
        headerShown: true,
        headerLargeTitleEnabled: true,
        headerShadowVisible: false,
        headerTintColor: c.foreground,
        headerTitleStyle: { color: c.foreground },
        headerLargeTitleStyle: { color: c.foreground },
        headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        contentStyle: { backgroundColor: c.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Progress" }} />
    </Stack>
  );
}
