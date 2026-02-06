import { TextStyle, ViewStyle } from "react-native";

export const theme = {
  colors: {
    accent: "#2563EB",
    background: "#F7F8FA",
    border: "#E5E7EB",
    card: "#FFFFFF",
    danger: "#B91C1C",
    muted: "#6B7280",
    skeleton: "#EAECEF",
    success: "#15803D",
    text: "#111827",
  },
  radius: {
    lg: 20,
    md: 14,
    sm: 10,
    xl: 28,
  },
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
  typography: {
    body: {
      fontSize: 15,
      lineHeight: 22,
    } satisfies TextStyle,
    caption: {
      fontSize: 12,
      lineHeight: 16,
    } satisfies TextStyle,
    h1: {
      fontSize: 28,
      fontWeight: "800",
      lineHeight: 34,
    } satisfies TextStyle,
    h2: {
      fontSize: 22,
      fontWeight: "700",
      lineHeight: 28,
    } satisfies TextStyle,
    h3: {
      fontSize: 18,
      fontWeight: "700",
      lineHeight: 24,
    } satisfies TextStyle,
    label: {
      fontSize: 13,
      fontWeight: "600",
      lineHeight: 18,
    } satisfies TextStyle,
  },
};

export const shadow = {
  card: {
    elevation: 2,
    shadowColor: "#111827",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  } satisfies ViewStyle,
};

export function pageMaxWidth(windowWidth: number): number {
  return windowWidth > 700 ? 680 : windowWidth;
}
