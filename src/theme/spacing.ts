import type { ViewStyle } from 'react-native';

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

/** Horizontal screen padding. */
export const gutter = 20;

/** Content is centred and capped on tablets so lines stay readable. */
export const maxContentWidth = 600;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  pill: 999,
} as const;

/** Soft, green-tinted shadows (New Architecture `boxShadow`, works on iOS and Android). */
export const shadows = {
  card: { boxShadow: '0px 4px 16px rgba(27, 59, 38, 0.07)' },
  raised: { boxShadow: '0px 8px 24px rgba(27, 59, 38, 0.12)' },
  bar: { boxShadow: '0px -4px 16px rgba(27, 59, 38, 0.06)' },
} satisfies Record<string, ViewStyle>;

/** Minimum touch target (dp). */
export const touchTarget = 48;
