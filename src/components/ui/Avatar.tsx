import { StyleSheet, Text, View } from "react-native";

import { theme } from "../../theme";

type AvatarProps = {
  name: string;
  size?: number;
};

export function Avatar({ name, size = 40 }: AvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <View style={[styles.avatar, { height: size, width: size, borderRadius: size / 2 }]}>
      <Text style={styles.initials}>{initials || "?"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
  },
  initials: {
    color: theme.colors.accent,
    fontSize: 14,
    fontWeight: "700",
  },
});
