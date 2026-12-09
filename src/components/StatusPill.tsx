import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '../theme';
import type { BookingStatus, MembershipStatus } from '../types/models';
import { AppText } from './AppText';

interface PillTone {
  bg: string;
  fg: string;
}

const TONES = {
  success: { bg: colors.primary50, fg: colors.primaryText },
  warning: { bg: colors.accentSoft, fg: colors.accentText },
  info: { bg: colors.infoSoft, fg: colors.info },
  danger: { bg: colors.errorSoft, fg: colors.error },
  neutral: { bg: '#EEF2EF', fg: colors.textSecondary },
} satisfies Record<string, PillTone>;

export type PillToneName = keyof typeof TONES;

export const BOOKING_STATUS: Record<
  BookingStatus,
  { label: string; tone: PillToneName }
> = {
  pending: { label: 'Awaiting confirmation', tone: 'warning' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  assigned: { label: 'Professional assigned', tone: 'info' },
  in_progress: { label: 'In progress', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

export const MEMBERSHIP_STATUS: Record<
  MembershipStatus,
  { label: string; tone: PillToneName }
> = {
  active: { label: 'Active', tone: 'success' },
  pending: { label: 'Pending activation', tone: 'warning' },
};

export function StatusPill({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: PillToneName;
}) {
  const t = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <AppText
        variant="captionStrong"
        color={t.fg}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {label}
      </AppText>
    </View>
  );
}

export function BookingStatusPill({ status }: { status: BookingStatus }) {
  const s = BOOKING_STATUS[status];
  return <StatusPill label={s.label} tone={s.tone} />;
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
