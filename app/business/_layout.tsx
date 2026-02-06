import { Redirect, Stack } from "expo-router";

import { theme } from "../../src/theme";
import { useAppStore } from "../../src/state/app-store";
import { useAuthStore } from "../../src/state/auth-store";

export default function BusinessLayout() {
  const appHydrated = useAppStore((state) => state.hydrated);
  const authHydrated = useAuthStore((state) => state.hydrated);
  const mode = useAppStore((state) => state.mode);
  const token = useAuthStore((state) => state.token);

  if (!appHydrated || !authHydrated) {
    return null;
  }

  if (!token) {
    return <Redirect href="/auth/phone" />;
  }

  if (mode !== "business") {
    return <Redirect href="/mode" />;
  }

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: theme.colors.background },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="setup" options={{ title: "Business Setup" }} />
      <Stack.Screen name="staff" options={{ title: "Staff" }} />
      <Stack.Screen name="appointment/[id]" options={{ title: "Appointment" }} />
    </Stack>
  );
}
