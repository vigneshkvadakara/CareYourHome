import { ChevronRight, Crown } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getPlan } from '../data/plans';
import { colors, radii, spacing } from '../theme';
import type { Booking, Membership, ServiceId } from '../types/models';
import { getUsage } from '../utils/coverage';
import { formatDateMedium } from '../utils/format';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';
import { MEMBERSHIP_STATUS, StatusPill } from './StatusPill';

export function visitsLeft(membership: Membership, bookings: Booking[]): number {
  const plan = getPlan(membership.planId);
  const usage = getUsage(bookings, membership);
  return (Object.entries(plan.allowances) as [ServiceId, number][]).reduce(
    (sum, [id, allowance]) => sum + Math.max(allowance - (usage[id] ?? 0), 0),
    0,
  );
}

export function MembershipCard({
  membership,
  bookings,
  onPress,
}: {
  membership: Membership;
  bookings: Booking[];
  onPress: () => void;
}) {
  const plan = getPlan(membership.planId);
  const status = MEMBERSHIP_STATUS[membership.status];
  const pending = membership.status === 'pending';
  const left = visitsLeft(membership, bookings);

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      style={styles.card}
      accessibilityLabel={`${plan.name} membership, ${status.label}. ${
        pending ? 'Our team will call you to activate it.' : `${left} visits left this month.`
      }`}
      accessibilityHint="Opens membership details"
    >
      <View style={[styles.circle, styles.circleA]} />
      <View style={[styles.circle, styles.circleB]} />
      <View style={styles.top}>
        <View style={styles.crown}>
          <Crown size={20} color={colors.accent} strokeWidth={2.2} />
        </View>
        <View style={styles.flex}>
          <AppText variant="caption" color={colors.white}>
            Your membership
          </AppText>
          <AppText variant="h2" color={colors.white}>
            {plan.name}
          </AppText>
        </View>
        <StatusPill label={status.label} tone={status.tone} />
      </View>
      <AppText variant="small" color={colors.white} style={styles.body}>
        {pending
          ? 'Thank you! Our team will call you to complete payment and activate your plan.'
          : `${membership.cycle === 'monthly' ? 'Monthly' : 'Yearly'} plan · Renews on ${formatDateMedium(
              membership.renewsOn,
            )}`}
      </AppText>
      <View style={styles.footer}>
        <AppText variant="bodyStrong" color={colors.white}>
          {pending ? 'View plan details' : `${left} visits left this month`}
        </AppText>
        <View style={styles.manage}>
          <AppText variant="smallStrong" color={colors.primaryText}>
            Manage
          </AppText>
          <ChevronRight size={16} color={colors.primaryText} strokeWidth={2.4} />
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    backgroundColor: colors.primaryStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    overflow: 'hidden',
    gap: spacing.md,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  circleA: { width: 180, height: 180, top: -70, right: -50 },
  circleB: { width: 110, height: 110, bottom: -50, right: 60 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  crown: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { opacity: 0.95 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  manage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.pill,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    paddingVertical: 6,
  },
});
