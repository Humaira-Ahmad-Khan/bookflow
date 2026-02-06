import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";

import { Button, Card, EmptyState, Header, Input, LoadingSkeleton, Screen } from "../../../src/components/ui";
import { listBusinessServices, saveBusinessService, ServiceItem } from "../../../src/mocks/api";
import { theme } from "../../../src/theme";

type FormState = {
  id?: string;
  name: string;
  durationMinutes: string;
  price: string;
};

const initialForm: FormState = {
  name: "",
  durationMinutes: "30",
  price: "40",
};

export default function BusinessServicesScreen() {
  const queryClient = useQueryClient();
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState<FormState>(initialForm);

  const query = useQuery({
    queryKey: ["business-services"],
    queryFn: listBusinessServices,
  });

  const mutation = useMutation({
    mutationFn: () =>
      saveBusinessService({
        id: form.id,
        durationMinutes: Number(form.durationMinutes),
        name: form.name.trim(),
        price: Number(form.price),
      }),
    onSuccess: async () => {
      setModalVisible(false);
      setForm(initialForm);
      await queryClient.invalidateQueries({ queryKey: ["business-services"] });
    },
  });

  const openAdd = () => {
    setForm(initialForm);
    setModalVisible(true);
  };

  const openEdit = (item: ServiceItem) => {
    setForm({
      id: item.id,
      durationMinutes: `${item.durationMinutes}`,
      name: item.name,
      price: `${item.price}`,
    });
    setModalVisible(true);
  };

  return (
    <Screen>
      <Header
        rightSlot={<Button onPress={openAdd} title="Add" />}
        subtitle="Add and edit services for your business."
        title="Services"
      />

      {query.isLoading ? <LoadingSkeleton rows={3} /> : null}
      {!query.isLoading && (query.data?.length ?? 0) === 0 ? <EmptyState title="No services yet" /> : null}
      {query.data?.map((item) => (
        <Card key={item.id} style={styles.card}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.meta}>
            {item.durationMinutes} mins - ${item.price.toFixed(2)}
          </Text>
          <View style={styles.space} />
          <Button onPress={() => openEdit(item)} title="Edit" variant="ghost" />
        </Card>
      ))}

      <Modal animationType="slide" onRequestClose={() => setModalVisible(false)} transparent visible={modalVisible}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <Text style={styles.modalTitle}>{form.id ? "Edit Service" : "Add Service"}</Text>
            <Input
              label="Name"
              onChangeText={(value) => setForm((prev) => ({ ...prev, name: value }))}
              value={form.name}
            />
            <Input
              keyboardType="number-pad"
              label="Duration (minutes)"
              onChangeText={(value) => setForm((prev) => ({ ...prev, durationMinutes: value }))}
              value={form.durationMinutes}
            />
            <Input
              keyboardType="decimal-pad"
              label="Price"
              onChangeText={(value) => setForm((prev) => ({ ...prev, price: value }))}
              value={form.price}
            />
            <Button loading={mutation.isPending} onPress={() => mutation.mutate()} title="Save Service" />
            <View style={styles.spaceSmall} />
            <Button onPress={() => setModalVisible(false)} title="Close" variant="ghost" />
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.muted,
    marginTop: theme.spacing.xs,
  },
  modalBackdrop: {
    backgroundColor: "rgba(0,0,0,0.28)",
    flex: 1,
    justifyContent: "flex-end",
    padding: theme.spacing.md,
  },
  modalCard: {
    borderRadius: theme.radius.xl,
  },
  modalTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: theme.spacing.sm,
  },
  space: {
    height: theme.spacing.sm,
  },
  spaceSmall: {
    height: theme.spacing.xs,
  },
  title: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
});
