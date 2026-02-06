import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, Card, Header, Input, Screen } from "../../src/components/ui";
import { theme } from "../../src/theme";
import { useAuthStore } from "../../src/state/auth-store";
import { useAppStore } from "../../src/state/app-store";

export default function OtpAuthScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string }>();
  const mode = useAppStore((state) => state.mode);
  const verifyOtp = useAuthStore((state) => state.verifyOtp);
  const requestOtp = useAuthStore((state) => state.requestOtp);
  const pendingChallenge = useAuthStore((state) => state.pendingChallenge);
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (!mode) {
    return <Redirect href="/mode" />;
  }

  if (!pendingChallenge) {
    return <Redirect href="/auth/phone" />;
  }

  const submit = async () => {
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit OTP");
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      await verifyOtp({ code });
      router.replace(mode === "customer" ? "/customer/home" : "/business/calendar");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!params.phone || secondsLeft > 0) {
      return;
    }
    setResending(true);
    try {
      await requestOtp(params.phone);
      setSecondsLeft(30);
    } finally {
      setResending(false);
    }
  };

  return (
    <Screen scroll={false}>
      <View style={styles.center}>
        <Header subtitle={`Code sent to ${params.phone ?? "your number"}`} title="Verify OTP" />
        <Card>
          <Input
            error={error}
            keyboardType="number-pad"
            label="6-digit code"
            maxLength={6}
            onChangeText={setCode}
            value={code}
          />
          <Button loading={loading} onPress={submit} title="Continue" />
          <Pressable disabled={secondsLeft > 0 || resending} onPress={resend} style={styles.resend}>
            <Text style={styles.resendText}>
              {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : resending ? "Resending..." : "Resend OTP"}
            </Text>
          </Pressable>
          <Text style={styles.dev}>Dev OTP: {pendingChallenge.devCode}</Text>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
  },
  dev: {
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: theme.spacing.sm,
    textAlign: "center",
  },
  resend: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.xs,
  },
  resendText: {
    color: theme.colors.accent,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});
