import { useNavigation } from '@react-navigation/native';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, gutter, maxContentWidth, spacing } from '../theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

export interface HeaderProps {
  title?: string;
  subtitle?: string;
  /** `large` is used by tab screens: left-aligned big title. */
  variant?: 'default' | 'large';
  /** Defaults to showing a back button whenever navigation can go back. */
  showBack?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
}

export function Header({
  title,
  subtitle,
  variant = 'default',
  showBack,
  onBack,
  right,
}: HeaderProps) {
  const navigation = useNavigation();
  const canGoBack = showBack ?? navigation.canGoBack();

  if (variant === 'large') {
    return (
      <View style={[styles.wrap, styles.large]}>
        <View style={styles.flex}>
          {!!title && (
            <AppText variant="h1" accessibilityRole="header">
              {title}
            </AppText>
          )}
          {!!subtitle && (
            <AppText variant="small" color={colors.textSecondary}>
              {subtitle}
            </AppText>
          )}
        </View>
        {right}
      </View>
    );
  }

  return (
    <View style={[styles.wrap, styles.bar]}>
      <View style={styles.side}>
        {canGoBack && (
          <IconButton
            icon={ChevronLeft}
            accessibilityLabel="Go back"
            onPress={onBack ?? (() => navigation.goBack())}
          />
        )}
      </View>
      <View style={styles.titleWrap}>
        {!!title && (
          <AppText
            variant="h3"
            align="center"
            numberOfLines={1}
            accessibilityRole="header"
            maxFontSizeMultiplier={1.3}
          >
            {title}
          </AppText>
        )}
        {!!subtitle && (
          <AppText
            variant="caption"
            align="center"
            color={colors.textSecondary}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {subtitle}
          </AppText>
        )}
      </View>
      <View style={[styles.side, styles.sideRight]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wrap: {
    width: '100%',
    maxWidth: maxContentWidth + gutter * 2,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
  },
  bar: {
    minHeight: 60,
    paddingHorizontal: spacing.lg,
  },
  large: {
    paddingHorizontal: gutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  side: { minWidth: 44, flexDirection: 'row' },
  sideRight: { justifyContent: 'flex-end' },
  titleWrap: { flex: 1, paddingHorizontal: spacing.sm },
});
