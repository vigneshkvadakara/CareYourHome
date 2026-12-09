import { BadgeCheck, ShieldCheck, Umbrella, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import { AppText } from './AppText';

const ITEMS: { icon: LucideIcon; label: string }[] = [
  { icon: ShieldCheck, label: 'Verified professionals' },
  { icon: BadgeCheck, label: 'Background-checked' },
  { icon: Umbrella, label: 'Insured service' },
];

export function TrustStrip() {
  return (
    <View
      style={styles.strip}
      accessible
      accessibilityLabel="Verified professionals, background-checked, insured service"
    >
      {ITEMS.map(({ icon: Icon, label }) => (
        <View key={label} style={styles.item}>
          <View style={styles.icon}>
            <Icon size={20} color={colors.primaryText} />
          </View>
          <AppText variant="caption" align="center" color={colors.text}>
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  item: { flex: 1, alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.xs },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
