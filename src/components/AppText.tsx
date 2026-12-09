import React from 'react';
import { Text, type TextProps } from 'react-native';
import { colors, typography, type TypographyVariant } from '../theme';

/** Headings are already large, so they grow less with the system text size. */
const MAX_SCALE: Partial<Record<TypographyVariant, number>> = {
  display: 1.4,
  h1: 1.4,
  h2: 1.6,
  h3: 1.8,
};

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export function AppText({
  variant = 'body',
  color = colors.text,
  align,
  style,
  maxFontSizeMultiplier,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? MAX_SCALE[variant] ?? 2}
      style={[typography[variant], { color }, align && { textAlign: align }, style]}
    />
  );
}
