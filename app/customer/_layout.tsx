import { Redirect, Stack } from "expo-router";

import { theme } from "../../src/theme";
import { useAppStore } from "../../src/state/app-store";
import { useAuthStore } from "../../src/state/auth-store";

export default function CustomerLayout() {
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

  if (mode !== "customer") {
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
      <Stack.Screen name="business/[id]" options={{ title: "Business" }} />
      <Stack.Screen name="book/[serviceId]" options={{ title: "Book Service" }} />
      <Stack.Screen name="confirm" options={{ title: "Confirm Booking" }} />
      <Stack.Screen name="booking/[id]" options={{ title: "Booking Details" }} />
    </Stack>
  );
}
