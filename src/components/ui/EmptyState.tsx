import { StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme";

type EmptyStateProps = {
  title: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  description: {
    color: theme.colors.muted,
    fontSize: theme.typography.body.fontSize,
    marginTop: theme.spacing.xs,
    textAlign: "center",
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.h3.fontSize,
    fontWeight: "700",
    textAlign: "center",
  },
  wrap: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    marginVertical: theme.spacing.md,
    padding: theme.spacing.lg,
  },
});
