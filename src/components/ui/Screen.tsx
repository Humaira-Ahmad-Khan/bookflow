import { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { pageMaxWidth, theme } from "../../theme";

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
}>;

export function Screen({ children, scroll = true }: ScreenProps) {
  const { width } = useWindowDimensions();
  const content = <View style={[styles.inner, { maxWidth: pageMaxWidth(width) }]}>{children}</View>;

  if (!scroll) {
    return (
      <SafeAreaView edges={["top"]} style={styles.container}>
        {content}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>{content}</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  inner: {
    alignSelf: "center",
    padding: theme.spacing.md,
    width: "100%",
  },
  scroll: {
    paddingBottom: theme.spacing.xl,
  },
});
