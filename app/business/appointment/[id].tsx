import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, EmptyState, Header, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { getBusinessAppointmentById, updateAppointmentStatus } from "../../../src/mocks/api";
import { theme } from "../../../src/theme";

export default function BusinessAppointmentDetailScreen() {
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ id: string }>();
  const appointmentId = Array.isArray(params.id) ? params.id[0] : params.id;

  const query = useQuery({
    queryKey: ["business-appointment", appointmentId],
    queryFn: () => getBusinessAppointmentById(appointmentId ?? ""),
    enabled: !!appointmentId,
  });

  const mutation = useMutation({
    mutationFn: (status: "confirmed" | "canceled" | "completed" | "no_show") =>
      updateAppointmentStatus(appointmentId ?? "", status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["business-appointment", appointmentId] }),
        queryClient.invalidateQueries({ queryKey: ["business-calendar"] }),
      ]);
    },
  });

  return (
    <Screen>
      <Header subtitle="Review and update appointment status." title="Appointment" />
      {query.isLoading ? <LoadingSkeleton rows={3} /> : null}
      {!query.isLoading && !query.data ? <EmptyState title="Appointment not found" /> : null}
      {query.data ? (
        <Card>
          <Text style={styles.title}>{query.data.serviceName}</Text>
          <Text style={styles.meta}>
            {query.data.date} at {query.data.time}
          </Text>
          <Text style={styles.meta}>Customer: {query.data.customerName}</Text>
          <Text style={styles.meta}>Status: {query.data.status}</Text>
          <Text style={styles.meta}>Payment: {query.data.paymentStatus}</Text>
        </Card>
      ) : null}

      <View style={styles.space} />
      <Button loading={mutation.isPending} onPress={() => mutation.mutate("confirmed")} title="Confirm" />
      <View style={styles.gap} />
      <Button loading={mutation.isPending} onPress={() => mutation.mutate("completed")} title="Complete" variant="secondary" />
      <View style={styles.gap} />
      <Button loading={mutation.isPending} onPress={() => mutation.mutate("no_show")} title="No-show" variant="ghost" />
      <View style={styles.gap} />
      <Button loading={mutation.isPending} onPress={() => mutation.mutate("canceled")} title="Cancel" variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: {
    height: theme.spacing.xs,
  },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  space: {
    height: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
});
