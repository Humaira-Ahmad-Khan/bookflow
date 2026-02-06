import { Redirect, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, Header, Screen } from "../src/components/ui";
import { theme } from "../src/theme";
import { useAppStore } from "../src/state/app-store";
import { useAuthStore } from "../src/state/auth-store";

export default function ModeScreen() {
  const router = useRouter();
  const appHydrated = useAppStore((state) => state.hydrated);
  const authHydrated = useAuthStore((state) => state.hydrated);
  const mode = useAppStore((state) => state.mode);
  const setMode = useAppStore((state) => state.setMode);

  if (!appHydrated || !authHydrated) {
    return null;
  }

  if (mode) {
    return <Redirect href="/auth/phone" />;
  }

  return (
    <Screen scroll={false}>
      <View style={styles.centered}>
        <Header subtitle="Choose how you will use BookFlow." title="Select Mode" />
        <Card>
          <Text style={styles.copy}>You can switch this later from profile.</Text>
          <Button
            onPress={() => {
              setMode("customer");
              router.replace("/auth/phone");
            }}
            title="Customer Mode"
          />
          <View style={styles.space} />
          <Button
            onPress={() => {
              setMode("business");
              router.replace("/auth/phone");
            }}
            title="Business Mode"
            variant="secondary"
          />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
  },
  copy: {
    color: theme.colors.muted,
    marginBottom: theme.spacing.md,
  },
  space: {
    height: theme.spacing.sm,
  },
});
