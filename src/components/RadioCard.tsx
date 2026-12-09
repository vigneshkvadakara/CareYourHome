import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface RadioCardProps {
  title: string;
  description?: string;
  meta?: string;
  selected: boolean;
  onPress: () => void;
  leading?: React.ReactNode;
  children?: React.ReactNode;
  accessibilityLabel?: string;
}

export function RadioCard({
  title,
  description,
  meta,
  selected,
  onPress,
  leading,
  children,
  accessibilityLabel,
}: RadioCardProps) {
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={
        accessibilityLabel ?? [title, description, meta].filter(Boolean).join(', ')
      }
      style={[styles.card, selected && styles.selected]}
    >
      <View style={styles.row}>
        {leading}
        <View style={styles.body}>
          <AppText variant="bodyStrong">{title}</AppText>
          {!!description && (
            <AppText variant="small" color={colors.textSecondary}>
              {description}
            </AppText>
          )}
          {!!meta && (
            <AppText variant="caption" color={colors.primaryText} style={styles.meta}>
              {meta}
            </AppText>
          )}
        </View>
        <View style={[styles.radio, selected && styles.radioOn]}>
          {selected && <View style={styles.dot} />}
        </View>
      </View>
      {children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: '#F6FBF7',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  body: { flex: 1, gap: 2 },
  meta: { marginTop: 2 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.primary },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
});
