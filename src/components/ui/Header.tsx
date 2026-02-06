import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme";

type HeaderProps = {
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
};

export function Header({ title, subtitle, rightSlot }: HeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.textWrap}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {rightSlot}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.md,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.body.fontSize,
    marginTop: theme.spacing.xs,
  },
  textWrap: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.h2.fontSize,
    fontWeight: "700",
  },
});
