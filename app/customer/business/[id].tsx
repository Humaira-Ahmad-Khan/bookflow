import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, EmptyState, Header, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { getBusinessById, listServicesByBusinessId } from "../../../src/mocks/api";
import { theme } from "../../../src/theme";

export default function CustomerBusinessDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const businessId = Array.isArray(params.id) ? params.id[0] : params.id;

  const businessQuery = useQuery({
    queryKey: ["business", businessId],
    queryFn: () => getBusinessById(businessId ?? ""),
    enabled: !!businessId,
  });

  const servicesQuery = useQuery({
    queryKey: ["business-services", businessId],
    queryFn: () => listServicesByBusinessId(businessId ?? ""),
    enabled: !!businessId,
  });

  return (
    <Screen>
      <Header subtitle="Choose a service and start booking." title="Business" />
      {businessQuery.isLoading ? (
        <LoadingSkeleton rows={2} />
      ) : businessQuery.data ? (
        <Card>
          <Text style={styles.name}>{businessQuery.data.name}</Text>
          <Text style={styles.meta}>{businessQuery.data.description}</Text>
          <Text style={styles.meta}>
            {businessQuery.data.category} - {businessQuery.data.hours}
          </Text>
        </Card>
      ) : (
        <EmptyState title="Business not found" />
      )}

      <View style={styles.space} />
      <Header title="Services" />
      {servicesQuery.isLoading ? <LoadingSkeleton rows={3} /> : null}
      {!servicesQuery.isLoading && (servicesQuery.data?.length ?? 0) === 0 ? <EmptyState title="No services yet" /> : null}
      {servicesQuery.data?.map((service) => (
        <Card key={service.id} style={styles.serviceCard}>
          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.meta}>
            {service.durationMinutes} mins - ${service.price.toFixed(2)}
          </Text>
          <View style={styles.spaceSmall} />
          <Button
            onPress={() =>
              router.push({
                pathname: "/customer/book/[serviceId]",
                params: { serviceId: service.id, businessId },
              })
            }
            title="Select Time"
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  name: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  serviceCard: {
    marginBottom: theme.spacing.sm,
  },
  serviceName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  space: {
    height: theme.spacing.md,
  },
  spaceSmall: {
    height: theme.spacing.xs,
  },
});
