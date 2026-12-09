import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, HomeCareIllustration } from '../../components';
import { LOWEST_MONTHLY_PRICE } from '../../data/plans';
import { colors, radii, spacing } from '../../theme';
import { formatINR } from '../../utils/format';

/** Hero for customers without a membership. */
export function PlansBanner({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.banner}>
      <View style={[styles.circle, styles.circleA]} />
      <View style={styles.text}>
        <AppText variant="caption" color={colors.white} style={styles.eyebrow}>
          CARE YOUR HOME MEMBERSHIP
        </AppText>
        <AppText variant="h2" color={colors.white}>
          Care for your home, even when you’re away
        </AppText>
        <AppText variant="small" color={colors.white}>
          {`Plans from ${formatINR(LOWEST_MONTHLY_PRICE)}/month`}
        </AppText>
        <Button
          title="View plans"
          size="sm"
          fullWidth={false}
          onPress={onPress}
          style={styles.cta}
          accessibilityHint="Opens membership plans"
        />
      </View>
      <View style={styles.art} pointerEvents="none">
        <HomeCareIllustration width={140} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.primaryStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 168,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  circleA: { width: 220, height: 220, right: -70, top: -60 },
  text: { flex: 1, gap: spacing.xs, zIndex: 1 },
  eyebrow: { letterSpacing: 0.8, opacity: 0.95 },
  cta: { marginTop: spacing.sm },
  art: { marginRight: -spacing.xl, marginBottom: -spacing.xl, alignSelf: 'flex-end' },
});
