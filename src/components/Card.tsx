import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radii, shadows, spacing } from '../theme';
import { PressableScale } from './PressableScale';

export interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

export function Card({
  children,
  onPress,
  padded = true,
  style,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: CardProps) {
  const cardStyle = [styles.card, padded && styles.padded, style];
  if (onPress) {
    return (
      <PressableScale
        onPress={onPress}
        style={cardStyle}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        testID={testID}
        scaleTo={0.98}
      >
        {children}
      </PressableScale>
    );
  }
  return (
    <View style={cardStyle} testID={testID}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    ...shadows.card,
  },
  padded: { padding: spacing.lg },
});
