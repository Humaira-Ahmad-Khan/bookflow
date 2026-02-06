import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, Chip, EmptyState, Header, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { cancelBooking, getBookingById, listAvailableSlots, rescheduleBooking } from "../../../src/mocks/api";
import { useAuthStore } from "../../../src/state/auth-store";
import { theme } from "../../../src/theme";

function dateOptions(baseDate?: string): string[] {
  const base = baseDate ? new Date(`${baseDate}T00:00:00.000Z`) : new Date();
  return Array.from({ length: 5 }).map((_, index) => {
    const next = new Date(base);
    next.setDate(base.getDate() + index);
    return next.toISOString().slice(0, 10);
  });
}

export default function CustomerBookingDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const bookingId = Array.isArray(params.id) ? params.id[0] : params.id;
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();

  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => getBookingById(bookingId ?? ""),
    enabled: !!bookingId,
  });

  const dates = useMemo(() => dateOptions(bookingQuery.data?.date), [bookingQuery.data?.date]);
  const [newDate, setNewDate] = useState(dates[0]);
  const [newTime, setNewTime] = useState<string | null>(null);

  const slotsQuery = useQuery({
    queryKey: ["booking-reschedule-slots", bookingQuery.data?.serviceId, newDate],
    queryFn: () => listAvailableSlots(bookingQuery.data?.serviceId ?? "", newDate),
    enabled: !!bookingQuery.data?.serviceId && !!newDate,
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelBooking(bookingId ?? ""),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["booking", bookingId] }),
        queryClient.invalidateQueries({ queryKey: ["customer-bookings", user?.phone] }),
      ]);
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: () => rescheduleBooking(bookingId ?? "", newDate, newTime ?? ""),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["booking", bookingId] }),
        queryClient.invalidateQueries({ queryKey: ["customer-bookings", user?.phone] }),
      ]);
    },
  });

  return (
    <Screen>
      <Header subtitle="Cancel or reschedule as needed." title="Booking Details" />
      {bookingQuery.isLoading ? <LoadingSkeleton rows={3} /> : null}
      {!bookingQuery.isLoading && !bookingQuery.data ? <EmptyState title="Booking not found" /> : null}
      {bookingQuery.data ? (
        <Card>
          <Text style={styles.title}>{bookingQuery.data.serviceName}</Text>
          <Text style={styles.meta}>
            {bookingQuery.data.date} at {bookingQuery.data.time}
          </Text>
          <Text style={styles.meta}>Status: {bookingQuery.data.status}</Text>
          <Text style={styles.meta}>Payment: {bookingQuery.data.paymentStatus}</Text>
          <View style={styles.space} />
          <Button
            loading={cancelMutation.isPending}
            onPress={() => cancelMutation.mutate()}
            title="Cancel Booking"
            variant="danger"
          />
        </Card>
      ) : null}

      {bookingQuery.data ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reschedule</Text>
          <View style={styles.wrap}>
            {dates.map((item) => (
              <Chip key={item} label={item.slice(5)} onPress={() => setNewDate(item)} selected={newDate === item} />
            ))}
          </View>
          <View style={styles.wrap}>
            {slotsQuery.data?.map((slot) => (
              <Chip key={slot} label={slot} onPress={() => setNewTime(slot)} selected={newTime === slot} />
            ))}
          </View>
          <Button
            disabled={!newTime}
            loading={rescheduleMutation.isPending}
            onPress={() => rescheduleMutation.mutate()}
            title="Reschedule Booking"
            variant="secondary"
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  section: {
    marginTop: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: theme.spacing.sm,
  },
  space: {
    height: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: theme.spacing.sm,
  },
});
