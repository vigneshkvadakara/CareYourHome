import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, shadows } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface IconButtonProps {
  icon: LucideIcon;
  onPress: () => void;
  accessibilityLabel: string;
  variant?: 'surface' | 'plain' | 'tinted';
  color?: string;
  badge?: number;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon: Icon,
  onPress,
  accessibilityLabel,
  variant = 'surface',
  color = colors.text,
  badge,
  size = 44,
  style,
}: IconButtonProps) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={
        badge ? `${accessibilityLabel}, ${badge} new` : accessibilityLabel
      }
      hitSlop={6}
      scaleTo={0.92}
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2 },
        variant === 'surface' && styles.surface,
        variant === 'tinted' && styles.tinted,
        style,
      ]}
    >
      <Icon size={22} color={color} strokeWidth={2} />
      {!!badge && (
        <View style={styles.badge}>
          <AppText variant="captionStrong" color={colors.white} maxFontSizeMultiplier={1.1}>
            {badge > 9 ? '9+' : badge}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  surface: { backgroundColor: colors.surface, ...shadows.card },
  tinted: { backgroundColor: colors.primary50 },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
