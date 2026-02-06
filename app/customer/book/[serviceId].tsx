import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, Chip, Header, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { getServiceById, listAvailableSlots } from "../../../src/mocks/api";
import { theme } from "../../../src/theme";

function getDateOptions(): string[] {
  const base = new Date();
  return Array.from({ length: 7 }).map((_, index) => {
    const next = new Date(base);
    next.setDate(base.getDate() + index);
    return next.toISOString().slice(0, 10);
  });
}

export default function CustomerBookServiceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ serviceId: string; businessId?: string }>();
  const serviceId = Array.isArray(params.serviceId) ? params.serviceId[0] : params.serviceId;
  const businessId = Array.isArray(params.businessId) ? params.businessId[0] : params.businessId;
  const dates = useMemo(() => getDateOptions(), []);
  const [date, setDate] = useState(dates[0]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const serviceQuery = useQuery({
    queryKey: ["service", serviceId],
    queryFn: () => getServiceById(serviceId ?? ""),
    enabled: !!serviceId,
  });

  const slotsQuery = useQuery({
    queryKey: ["slots", serviceId, date],
    queryFn: () => listAvailableSlots(serviceId ?? "", date),
    enabled: !!serviceId && !!date,
  });

  return (
    <Screen>
      <Header subtitle="Pick a date and available time slot." title={serviceQuery.data?.name ?? "Book Service"} />

      <Text style={styles.sectionTitle}>Date</Text>
      <View style={styles.wrap}>
        {dates.map((item) => (
          <Chip key={item} label={item.slice(5)} onPress={() => setDate(item)} selected={date === item} />
        ))}
      </View>

      <Text style={styles.sectionTitle}>Available Times</Text>
      {slotsQuery.isLoading ? <LoadingSkeleton rows={2} /> : null}
      <View style={styles.wrap}>
        {slotsQuery.data?.map((slot) => (
          <Chip key={slot} label={slot} onPress={() => setSelectedTime(slot)} selected={selectedTime === slot} />
        ))}
      </View>
      {!slotsQuery.isLoading && (slotsQuery.data?.length ?? 0) === 0 ? <Text style={styles.empty}>No slots available.</Text> : null}

      <View style={styles.buttonWrap}>
        <Button
          disabled={!selectedTime}
          onPress={() =>
            router.push({
              pathname: "/customer/confirm",
              params: { businessId, date, serviceId, time: selectedTime ?? "" },
            })
          }
          title="Continue"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  buttonWrap: {
    marginTop: theme.spacing.lg,
  },
  empty: {
    color: theme.colors.muted,
    marginTop: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
    marginTop: theme.spacing.md,
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});
