import { Check, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface ChipProps {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  /** Shows a check when selected (for multi-select chips). */
  showCheck?: boolean;
  accessibilityHint?: string;
}

export function Chip({
  label,
  selected = false,
  disabled = false,
  onPress,
  icon: Icon,
  showCheck = false,
  accessibilityHint,
}: ChipProps) {
  const fg = disabled
    ? colors.textMuted
    : selected
    ? colors.primaryText
    : colors.text;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.95}
      accessibilityRole={showCheck ? 'checkbox' : 'radio'}
      accessibilityState={{ selected, checked: selected, disabled }}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={[
        styles.chip,
        selected && styles.selected,
        disabled && styles.disabled,
      ]}
    >
      {showCheck && selected ? (
        <Check size={16} color={fg} strokeWidth={2.6} />
      ) : Icon ? (
        <Icon size={16} color={fg} />
      ) : null}
      <AppText
        variant={selected ? 'smallStrong' : 'smallMedium'}
        color={fg}
        maxFontSizeMultiplier={1.3}
        style={disabled && styles.strike}
      >
        {label}
      </AppText>
    </PressableScale>
  );
}

export function ChipGroup({ children }: { children: React.ReactNode }) {
  return <View style={styles.group}>{children}</View>;
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary50,
  },
  disabled: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
  },
  strike: { textDecorationLine: 'line-through' },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
