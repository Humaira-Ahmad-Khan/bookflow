import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Card, EmptyState, Header, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { BookingItem, listCustomerBookings } from "../../../src/mocks/api";
import { useAuthStore } from "../../../src/state/auth-store";
import { theme } from "../../../src/theme";

type BookingTab = "upcoming" | "past";

export default function CustomerBookingsScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [tab, setTab] = useState<BookingTab>("upcoming");

  const query = useQuery({
    queryKey: ["customer-bookings", user?.phone],
    queryFn: () => listCustomerBookings(user?.phone ?? ""),
    enabled: !!user?.phone,
  });

  const list: BookingItem[] = tab === "upcoming" ? query.data?.upcoming ?? [] : query.data?.past ?? [];

  return (
    <Screen>
      <Header subtitle="Upcoming and past appointments." title="My Bookings" />
      <View style={styles.tabs}>
        <Pressable onPress={() => setTab("upcoming")} style={[styles.tab, tab === "upcoming" ? styles.activeTab : null]}>
          <Text style={[styles.tabText, tab === "upcoming" ? styles.activeTabText : null]}>Upcoming</Text>
        </Pressable>
        <Pressable onPress={() => setTab("past")} style={[styles.tab, tab === "past" ? styles.activeTab : null]}>
          <Text style={[styles.tabText, tab === "past" ? styles.activeTabText : null]}>Past</Text>
        </Pressable>
      </View>

      {query.isLoading ? <LoadingSkeleton rows={3} /> : null}
      {!query.isLoading && list.length === 0 ? <EmptyState title="No bookings yet" /> : null}
      {list.map((item) => (
        <Card key={item.id} style={styles.card}>
          <Text style={styles.title}>{item.serviceName}</Text>
          <Text style={styles.meta}>
            {item.date} - {item.time}
          </Text>
          <Text style={styles.meta}>
            Status: {item.status} - Payment: {item.paymentStatus}
          </Text>
          <Pressable onPress={() => router.push(`/customer/booking/${item.id}`)} style={styles.linkWrap}>
            <Text style={styles.link}>View details</Text>
          </Pressable>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  activeTab: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  card: {
    marginTop: theme.spacing.sm,
  },
  link: {
    color: theme.colors.accent,
    fontWeight: "600",
  },
  linkWrap: {
    marginTop: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  tab: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flex: 1,
    paddingVertical: theme.spacing.sm,
  },
  tabText: {
    color: theme.colors.text,
    fontWeight: "600",
  },
  tabs: {
    columnGap: theme.spacing.xs,
    flexDirection: "row",
    marginBottom: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
});
