import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";

import { Button, Card, EmptyState, Header, Input, LoadingSkeleton, Screen } from "../../src/components/ui";
import { addBusinessStaff, listBusinessStaff } from "../../src/mocks/api";
import { theme } from "../../src/theme";

export default function BusinessStaffScreen() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [role, setRole] = useState("Stylist");

  const query = useQuery({
    queryKey: ["business-staff"],
    queryFn: listBusinessStaff,
  });

  const addMutation = useMutation({
    mutationFn: () => addBusinessStaff({ name: name.trim(), role: role.trim() }),
    onSuccess: async () => {
      setName("");
      setRole("Stylist");
      await queryClient.invalidateQueries({ queryKey: ["business-staff"] });
    },
  });

  return (
    <Screen>
      <Header subtitle="Manage your team members." title="Staff" />
      <Card>
        <Input label="Staff Name" onChangeText={setName} value={name} />
        <Input label="Role" onChangeText={setRole} value={role} />
        <Button loading={addMutation.isPending} onPress={() => addMutation.mutate()} title="Add Staff" />
      </Card>

      {query.isLoading ? <LoadingSkeleton rows={3} /> : null}
      {!query.isLoading && (query.data?.length ?? 0) === 0 ? <EmptyState title="No staff added yet" /> : null}
      {query.data?.map((member) => (
        <Card key={member.id} style={styles.staffCard}>
          <Text style={styles.name}>{member.name}</Text>
          <Text style={styles.meta}>{member.role}</Text>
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
    fontSize: 16,
    fontWeight: "700",
  },
  staffCard: {
    marginTop: theme.spacing.sm,
  },
});
