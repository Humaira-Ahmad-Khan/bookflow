import { Redirect } from "expo-router";

import { useAuthStore } from "../src/state/auth-store";
import { useAppStore } from "../src/state/app-store";

export default function Index() {
  const authHydrated = useAuthStore((state) => state.hydrated);
  const appHydrated = useAppStore((state) => state.hydrated);
  const token = useAuthStore((state) => state.token);
  const mode = useAppStore((state) => state.mode);

  if (!authHydrated || !appHydrated) {
    return null;
  }

  if (!mode) {
    return <Redirect href="/mode" />;
  }

  if (!token) {
    return <Redirect href="/auth/phone" />;
  }

  return <Redirect href={mode === "customer" ? "/customer/home" : "/business/calendar"} />;
}
