import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import { AppText } from './AppText';

export function StepIndicator({
  steps,
  current,
}: {
  steps: string[];
  /** 0-based index of the current step. */
  current: number;
}) {
  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current + 1} of ${steps.length}: ${steps[current]}`}
      accessibilityValue={{ min: 1, max: steps.length, now: current + 1 }}
    >
      <View style={styles.labels}>
        <AppText variant="caption" color={colors.textSecondary} maxFontSizeMultiplier={1.3}>
          Step {current + 1} of {steps.length}
        </AppText>
        <AppText variant="captionStrong" color={colors.primaryText} maxFontSizeMultiplier={1.3}>
          {steps[current]}
        </AppText>
      </View>
      <View style={styles.bars}>
        {steps.map((step, i) => (
          <View
            key={step}
            style={[styles.bar, i <= current && styles.barDone]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, marginBottom: spacing.xl },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  bars: { flexDirection: 'row', gap: 6 },
  bar: {
    flex: 1,
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.primary100,
  },
  barDone: { backgroundColor: colors.primary },
});
