import { CloudOff, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { IconBadgeArt } from './illustrations/IconBadgeArt';

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}) {
  return (
    <View style={[styles.wrap, compact && styles.compact]}>
      <IconBadgeArt icon={icon} size={compact ? 96 : 132} />
      <View style={styles.text}>
        <AppText variant="h3" align="center">
          {title}
        </AppText>
        {!!message && (
          <AppText variant="small" align="center" color={colors.textSecondary}>
            {message}
          </AppText>
        )}
      </View>
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          size="md"
          fullWidth={false}
        />
      )}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
  compact = false,
}: {
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}) {
  return (
    <View style={[styles.wrap, compact && styles.compact]} accessibilityLiveRegion="polite">
      <IconBadgeArt icon={CloudOff} tone="red" size={compact ? 96 : 132} />
      <View style={styles.text}>
        <AppText variant="h3" align="center">
          Something went wrong
        </AppText>
        <AppText variant="small" align="center" color={colors.textSecondary}>
          {message ?? 'Please check your connection and try again.'}
        </AppText>
      </View>
      {onRetry && (
        <Button
          title="Try again"
          onPress={onRetry}
          variant="outline"
          size="md"
          fullWidth={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  compact: { paddingVertical: spacing.xxl },
  text: { gap: spacing.xs, maxWidth: 320 },
});
