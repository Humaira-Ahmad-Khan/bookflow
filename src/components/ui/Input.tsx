import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { theme } from "../../theme";

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
};

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput placeholderTextColor={theme.colors.muted} style={[styles.input, style]} {...props} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.sm,
    width: "100%",
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.typography.caption.fontSize,
    marginTop: theme.spacing.xs,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    color: theme.colors.text,
    fontSize: theme.typography.body.fontSize,
    minHeight: 48,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  label: {
    color: theme.colors.text,
    fontSize: theme.typography.label.fontSize,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
});
