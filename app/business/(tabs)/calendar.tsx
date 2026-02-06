import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Card, EmptyState, Header, Input, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { listBusinessAppointments } from "../../../src/mocks/api";
import { theme } from "../../../src/theme";

function todayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function BusinessCalendarScreen() {
  const router = useRouter();
  const [date, setDate] = useState(todayDateKey());
  const query = useQuery({
    queryKey: ["business-calendar", date],
    queryFn: () => listBusinessAppointments(date),
  });

  return (
    <Screen>
      <Header subtitle="Day view appointments with status badges." title="Calendar" />
      <Input label="Date (YYYY-MM-DD)" onChangeText={setDate} value={date} />

      {query.isLoading ? <LoadingSkeleton rows={3} /> : null}
      {!query.isLoading && (query.data?.length ?? 0) === 0 ? <EmptyState title="No bookings yet" /> : null}
      {query.data?.map((item) => (
        <Pressable key={item.id} onPress={() => router.push(`/business/appointment/${item.id}`)}>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.time}>{item.time}</Text>
              <Text style={styles.title}>{item.serviceName}</Text>
              <Text style={[styles.badge, styles[`status_${item.status}` as keyof typeof styles]]}>{item.status}</Text>
            </View>
            <Text style={styles.meta}>{item.customerName}</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    fontSize: 11,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  card: {
    marginBottom: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
  },
  status_canceled: {
    backgroundColor: "#FEE2E2",
    color: "#B91C1C",
  },
  status_completed: {
    backgroundColor: "#DCFCE7",
    color: "#166534",
  },
  status_confirmed: {
    backgroundColor: "#DBEAFE",
    color: "#1D4ED8",
  },
  status_no_show: {
    backgroundColor: "#FEF3C7",
    color: "#92400E",
  },
  status_pending: {
    backgroundColor: "#E5E7EB",
    color: "#374151",
  },
  time: {
    color: theme.colors.accent,
    fontWeight: "700",
    marginRight: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
  },
});
