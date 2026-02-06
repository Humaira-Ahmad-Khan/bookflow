import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, Header, Input, Screen } from "../../src/components/ui";
import { theme } from "../../src/theme";
import { useAuthStore } from "../../src/state/auth-store";
import { useAppStore } from "../../src/state/app-store";

export default function PhoneAuthScreen() {
  const router = useRouter();
  const mode = useAppStore((state) => state.mode);
  const token = useAuthStore((state) => state.token);
  const requestOtp = useAuthStore((state) => state.requestOtp);
  const [phone, setPhone] = useState("+1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  if (!mode) {
    return <Redirect href="/mode" />;
  }

  if (token) {
    return <Redirect href={mode === "customer" ? "/customer/home" : "/business/calendar"} />;
  }

  const submit = async () => {
    if (!/^\+?[0-9]{8,15}$/.test(phone)) {
      setError("Enter a valid phone number");
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await requestOtp(phone);
      router.push({ pathname: "/auth/otp", params: { phone } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll={false}>
      <View style={styles.center}>
        <Header subtitle={`Mode: ${mode === "customer" ? "Customer" : "Business"}`} title="Phone Login" />
        <Card>
          <Input keyboardType="phone-pad" label="Phone Number" onChangeText={setPhone} value={phone} error={error} />
          <Button loading={loading} onPress={submit} title="Send OTP" />
          <Text style={styles.caption}>OTP expires in 5 minutes.</Text>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  caption: {
    color: theme.colors.muted,
    marginTop: theme.spacing.sm,
    textAlign: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
  },
});
