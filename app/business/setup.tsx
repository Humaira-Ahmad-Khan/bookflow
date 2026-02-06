import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";

import { Button, Card, Header, Input, LoadingSkeleton, Screen } from "../../src/components/ui";
import { getBusinessProfile, updateBusinessProfile } from "../../src/mocks/api";
import { theme } from "../../src/theme";

export default function BusinessSetupScreen() {
  const profileQuery = useQuery({
    queryKey: ["business-profile"],
    queryFn: getBusinessProfile,
  });

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");

  useEffect(() => {
    if (profileQuery.data) {
      setName(profileQuery.data.name);
      setAddress(profileQuery.data.address);
      setHours(profileQuery.data.hours);
    }
  }, [profileQuery.data]);

  const saveMutation = useMutation({
    mutationFn: () => updateBusinessProfile({ address, hours, name }),
    onSuccess: () => {
      profileQuery.refetch();
    },
  });

  return (
    <Screen>
      <Header subtitle="Name, address, and business hours." title="Business Setup" />
      {profileQuery.isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <Card>
          <Input label="Business Name" onChangeText={setName} value={name} />
          <Input label="Address" onChangeText={setAddress} value={address} />
          <Input label="Hours" onChangeText={setHours} value={hours} />
          <Button loading={saveMutation.isPending} onPress={() => saveMutation.mutate()} title="Save Profile" />
          <Text style={styles.note}>Changes are saved to local mock data.</Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: {
    color: theme.colors.muted,
    marginTop: theme.spacing.sm,
    textAlign: "center",
  },
});
