import { Animated, StyleSheet, View } from "react-native";
import { useEffect, useRef } from "react";

import { theme } from "../../theme";

type LoadingSkeletonProps = {
  rows?: number;
};

export function LoadingSkeleton({ rows = 3 }: LoadingSkeletonProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View>
      {Array.from({ length: rows }).map((_, index) => (
        <Animated.View key={`sk_${index}`} style={[styles.line, { opacity }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    backgroundColor: theme.colors.skeleton,
    borderRadius: 8,
    height: 20,
    marginBottom: theme.spacing.sm,
    width: "100%",
  },
});
