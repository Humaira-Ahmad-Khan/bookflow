import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, Header, Input, Screen } from "../../src/components/ui";
import { createBooking, getBusinessById, getServiceById } from "../../src/mocks/api";
import { useAuthStore } from "../../src/state/auth-store";
import { theme } from "../../src/theme";

export default function CustomerConfirmScreen() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const params = useLocalSearchParams<{ serviceId?: string; businessId?: string; date?: string; time?: string }>();
  const user = useAuthStore((state) => state.user);
  const [notes, setNotes] = useState("");
  const [payDeposit, setPayDeposit] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const serviceId = Array.isArray(params.serviceId) ? params.serviceId[0] : params.serviceId;
  const businessId = Array.isArray(params.businessId) ? params.businessId[0] : params.businessId;
  const date = Array.isArray(params.date) ? params.date[0] : params.date;
  const time = Array.isArray(params.time) ? params.time[0] : params.time;

  const serviceQuery = useQuery({
    queryKey: ["confirm-data", serviceId, businessId],
    queryFn: async () => {
      if (!serviceId || !businessId) {
        throw new Error("Missing booking params.");
      }
      const [service, business] = await Promise.all([getServiceById(serviceId), getBusinessById(businessId)]);
      return { business, service };
    },
    enabled: !!serviceId && !!businessId,
  });

  const confirmMutation = useMutation({
    mutationFn: async () => {
      if (!serviceId || !businessId || !date || !time || !user?.phone) {
        throw new Error("Missing booking data.");
      }
      return createBooking({
        businessId,
        customerName: user.name ?? "Customer",
        customerPhone: user.phone,
        date,
        notes,
        payDeposit,
        serviceId,
        time,
      });
    },
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ["customer-bookings", user?.phone] });
      router.replace(`/customer/booking/${created.id}`);
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Failed to confirm booking");
    },
  });

  const service = serviceQuery.data?.service;
  const business = serviceQuery.data?.business;
  const deposit = service ? Number((service.price * 0.3).toFixed(2)) : 0;

  return (
    <Screen>
      <Header subtitle="Review and confirm your booking." title="Booking Summary" />
      {serviceQuery.isLoading ? <Text style={styles.meta}>Loading booking summary...</Text> : null}
      <Card>
        <Text style={styles.title}>{service?.name ?? "Service"}</Text>
        <Text style={styles.meta}>{business?.name ?? "Business"}</Text>
        <Text style={styles.meta}>
          {date} at {time}
        </Text>
        <Text style={styles.meta}>Price: ${service?.price.toFixed(2) ?? "0.00"}</Text>
        <Text style={styles.meta}>Deposit: ${deposit.toFixed(2)}</Text>
      </Card>

      <View style={styles.space} />
      <Input label="Notes (optional)" multiline onChangeText={setNotes} style={styles.notes} value={notes} />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        onPress={() => setPayDeposit((prev) => !prev)}
        title={payDeposit ? "Pay Deposit Selected" : "Switch To Pay Later"}
        variant="ghost"
      />
      <View style={styles.spaceSmall} />
      <Button loading={confirmMutation.isPending} onPress={() => confirmMutation.mutate()} title="Confirm Booking" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: {
    color: theme.colors.danger,
    marginBottom: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  notes: {
    minHeight: 88,
    textAlignVertical: "top",
  },
  space: {
    height: theme.spacing.md,
  },
  spaceSmall: {
    height: theme.spacing.xs,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
});
