import { Pressable, StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme";

type ButtonProps = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export function Button({ title, onPress, disabled, loading, variant = "primary" }: ButtonProps) {
  const buttonStyles = [styles.base, styles[variant], disabled ? styles.disabled : null];
  const textStyles = [styles.text, variant === "ghost" ? styles.ghostText : styles.filledText];

  return (
    <Pressable disabled={disabled || loading} onPress={onPress} style={buttonStyles}>
      {loading ? <View style={styles.dot} /> : null}
      <Text style={textStyles}>{loading ? "Please wait..." : title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: theme.radius.md,
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  danger: {
    backgroundColor: theme.colors.danger,
  },
  disabled: {
    opacity: 0.5,
  },
  dot: {
    backgroundColor: "#FFFFFF",
    borderRadius: 4,
    height: 8,
    width: 8,
  },
  filledText: {
    color: "#FFFFFF",
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: theme.colors.border,
    borderWidth: 1,
  },
  ghostText: {
    color: theme.colors.text,
  },
  primary: {
    backgroundColor: theme.colors.accent,
  },
  secondary: {
    backgroundColor: "#1D4ED8",
  },
  text: {
    fontSize: 15,
    fontWeight: "700",
  },
});
