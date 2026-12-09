import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import { AppText } from './AppText';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  destructive?: boolean;
  showChevron?: boolean;
  last?: boolean;
  accessibilityHint?: string;
}

/** Settings-style row. Group rows inside a Card with `padded={false}`. */
export function ListRow({
  title,
  subtitle,
  icon: Icon,
  iconColor = colors.primaryText,
  iconBg = colors.primary50,
  onPress,
  right,
  destructive = false,
  showChevron = !!onPress && !right,
  last = false,
  accessibilityHint,
}: ListRowProps) {
  const content = (
    <View style={[styles.row, !last && styles.divider]}>
      {Icon && (
        <View
          style={[
            styles.icon,
            { backgroundColor: destructive ? colors.errorSoft : iconBg },
          ]}
        >
          <Icon size={20} color={destructive ? colors.error : iconColor} />
        </View>
      )}
      <View style={styles.body}>
        <AppText
          variant="bodyMedium"
          color={destructive ? colors.error : colors.text}
        >
          {title}
        </AppText>
        {!!subtitle && (
          <AppText variant="small" color={colors.textSecondary}>
            {subtitle}
          </AppText>
        )}
      </View>
      {right}
      {showChevron && <ChevronRight size={20} color={colors.textMuted} />}
    </View>
  );

  if (!onPress) {
    return content;
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
});
