import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gutter, maxContentWidth, shadows, spacing } from '../theme';

/** Sticky footer for primary actions, respecting the home-indicator area. */
export function BottomBar({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, spacing.lg) },
      ]}
    >
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    paddingTop: spacing.md,
    paddingHorizontal: gutter,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...shadows.bar,
  },
  inner: {
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    gap: spacing.sm,
  },
});
