import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Avatar, Button, Card, Header, Screen } from "../../../src/components/ui";
import { useAppStore } from "../../../src/state/app-store";
import { useAuthStore } from "../../../src/state/auth-store";
import { theme } from "../../../src/theme";

export default function BusinessProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const setMode = useAppStore((state) => state.setMode);

  return (
    <Screen>
      <Header subtitle="Business account and settings." title="Profile" />
      <Card>
        <View style={styles.row}>
          <Avatar name={user?.name ?? "Business Owner"} size={48} />
          <View style={styles.grow}>
            <Text style={styles.name}>{user?.name ?? "Business Owner"}</Text>
            <Text style={styles.meta}>{user?.phone ?? ""}</Text>
          </View>
        </View>
      </Card>

      <View style={styles.space} />
      <Button onPress={() => router.push("/business/setup")} title="Business Setup" />
      <View style={styles.spaceSmall} />
      <Button onPress={() => router.push("/business/staff")} title="Manage Staff" variant="secondary" />
      <View style={styles.spaceSmall} />
      <Button
        onPress={() => {
          setMode("customer");
          router.replace("/customer/home");
        }}
        title="Switch To Customer Mode"
        variant="ghost"
      />
      <View style={styles.spaceSmall} />
      <Button
        onPress={async () => {
          await signOut();
          router.replace("/auth/phone");
        }}
        title="Sign Out"
        variant="danger"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  name: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
  },
  space: {
    height: theme.spacing.md,
  },
  spaceSmall: {
    height: theme.spacing.xs,
  },
});
