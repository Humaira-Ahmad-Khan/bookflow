import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Avatar, Button, Card, EmptyState, Header, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { getFeaturedBusiness, listCustomerBookings } from "../../../src/mocks/api";
import { useAuthStore } from "../../../src/state/auth-store";
import { theme } from "../../../src/theme";

export default function CustomerHomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  const featuredQuery = useQuery({
    queryKey: ["featured-business"],
    queryFn: getFeaturedBusiness,
  });

  const bookingsQuery = useQuery({
    queryKey: ["customer-bookings", user?.phone],
    queryFn: () => listCustomerBookings(user?.phone ?? ""),
    enabled: !!user?.phone,
  });

  const upcoming = bookingsQuery.data?.upcoming?.[0];

  return (
    <Screen>
      <Header subtitle="Book faster and manage appointments." title="Customer" />

      {featuredQuery.isLoading ? (
        <LoadingSkeleton rows={2} />
      ) : featuredQuery.data ? (
        <Card>
          <View style={styles.row}>
            <Avatar name={featuredQuery.data.name} />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>{featuredQuery.data.name}</Text>
              <Text style={styles.meta}>
                {featuredQuery.data.category} - {featuredQuery.data.address}
              </Text>
            </View>
          </View>
          <Text style={styles.rating}>Rating {featuredQuery.data.rating}</Text>
          <View style={styles.actions}>
            <Button onPress={() => router.push(`/customer/business/${featuredQuery.data.id}`)} title="Book Now" />
            <View style={styles.gap} />
            <Button onPress={() => router.push("/customer/bookings")} title="My Bookings" variant="ghost" />
          </View>
        </Card>
      ) : (
        <EmptyState description="Check again in a moment." title="No businesses available" />
      )}

      <View style={styles.spaceLg} />
      <Header subtitle="Your next appointment at a glance." title="Upcoming Booking" />
      {bookingsQuery.isLoading ? (
        <LoadingSkeleton rows={2} />
      ) : upcoming ? (
        <Card>
          <Text style={styles.cardTitle}>{upcoming.serviceName}</Text>
          <Text style={styles.meta}>
            {upcoming.date} at {upcoming.time}
          </Text>
          <Text style={styles.meta}>Payment: {upcoming.paymentStatus}</Text>
          <View style={styles.space} />
          <Button onPress={() => router.push(`/customer/booking/${upcoming.id}`)} title="View Details" variant="secondary" />
        </Card>
      ) : (
        <EmptyState description="Tap Book Now to create your first appointment." title="No bookings yet" />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: theme.spacing.md,
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  gap: {
    height: theme.spacing.xs,
  },
  grow: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  rating: {
    color: theme.colors.accent,
    fontSize: 13,
    fontWeight: "600",
    marginTop: theme.spacing.sm,
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
  },
  space: {
    height: theme.spacing.sm,
  },
  spaceLg: {
    height: theme.spacing.lg,
  },
});
