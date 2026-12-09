import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, radii, spacing } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export type ButtonVariant =
  | 'cta'
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';

interface VariantStyle {
  bg: string;
  pressedBg: string;
  fg: string;
  border?: string;
}

const VARIANTS: Record<ButtonVariant, VariantStyle> = {
  // Amber CTA always carries dark text for contrast.
  cta: { bg: colors.accent, pressedBg: colors.accentPressed, fg: colors.textOnAccent },
  primary: {
    bg: colors.primaryStrong,
    pressedBg: colors.primaryDark,
    fg: colors.textOnPrimary,
  },
  secondary: { bg: colors.primary50, pressedBg: colors.primary100, fg: colors.primaryText },
  outline: {
    bg: colors.surface,
    pressedBg: colors.primary50,
    fg: colors.primaryText,
    border: colors.primary,
  },
  ghost: { bg: 'transparent', pressedBg: colors.primary50, fg: colors.primaryText },
  danger: {
    bg: colors.errorSoft,
    pressedBg: '#F9DADA',
    fg: colors.error,
  },
};

const SIZES: Record<ButtonSize, { height: number; radius: number; px: number; icon: number }> = {
  lg: { height: 56, radius: radii.lg, px: spacing.xxl, icon: 20 },
  md: { height: 48, radius: 14, px: spacing.xl, icon: 18 },
  sm: { height: 40, radius: radii.md, px: spacing.lg, icon: 16 },
};

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export function Button({
  title,
  onPress,
  variant = 'cta',
  size = 'lg',
  loading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  fullWidth = true,
  style,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const v = VARIANTS[variant];
  const s = SIZES[size];
  const inactive = disabled || loading;

  return (
    <PressableScale
      onPress={onPress}
      disabled={inactive}
      testID={testID}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      hitSlop={size === 'sm' ? 4 : 0}
      style={[fullWidth ? styles.full : styles.auto, style]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.base,
            {
              minHeight: s.height,
              borderRadius: s.radius,
              paddingHorizontal: s.px,
              backgroundColor: pressed ? v.pressedBg : v.bg,
            },
            v.border && [styles.bordered, { borderColor: v.border }],
            disabled && styles.disabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={v.fg} />
          ) : (
            <>
              {LeftIcon && <LeftIcon size={s.icon} color={v.fg} strokeWidth={2.2} />}
              <AppText
                variant={size === 'sm' ? 'smallStrong' : 'button'}
                color={v.fg}
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
              >
                {title}
              </AppText>
              {RightIcon && <RightIcon size={s.icon} color={v.fg} strokeWidth={2.2} />}
            </>
          )}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  full: { alignSelf: 'stretch' },
  auto: { alignSelf: 'flex-start' },
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  bordered: { borderWidth: 1.5 },
  disabled: { opacity: 0.45 },
});
