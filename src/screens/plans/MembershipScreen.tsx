import { Crown, Headset, Repeat } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  Header,
  PressableScale,
  Screen,
  SectionHeader,
  ServiceIcon,
  StatusPill,
  MEMBERSHIP_STATUS,
} from '../../components';
import { allowanceUnit, getPlan } from '../../data/plans';
import { getService } from '../../data/services';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, radii, spacing } from '../../theme';
import type { ServiceId } from '../../types/models';
import { getCurrentCycle, getUsage } from '../../utils/coverage';
import { formatDateMedium, formatINR } from '../../utils/format';

export function MembershipScreen({ navigation }: RootScreenProps<'Membership'>) {
  const { membership, bookings } = useAppData();

  if (!membership) {
    return (
      <Screen header={<Header title="My membership" />}>
        <EmptyState
          icon={Crown}
          title="No membership yet"
          message="Memberships include monthly visits for cleaning, inspections, parent care and more."
          actionLabel="View plans"
          onAction={() => navigation.navigate('Plans')}
        />
      </Screen>
    );
  }

  const plan = getPlan(membership.planId);
  const status = MEMBERSHIP_STATUS[membership.status];
  const usage = getUsage(bookings, membership);
  const cycleWindow = getCurrentCycle(membership);
  const allowances = Object.entries(plan.allowances) as [ServiceId, number][];

  return (
    <Screen header={<Header title="My membership" />}>
      <View style={styles.hero}>
        <View style={[styles.circle, styles.circleA]} />
        <View style={styles.heroTop}>
          <View style={styles.crown}>
            <Crown size={22} color={colors.accent} />
          </View>
          <StatusPill label={status.label} tone={status.tone} />
        </View>
        <AppText variant="display" color={colors.white}>
          {plan.name}
        </AppText>
        <AppText variant="body" color={colors.white}>
          {`${formatINR(membership.price)} · ${membership.cycle === 'monthly' ? 'Monthly' : 'Yearly'} plan`}
        </AppText>
        <AppText variant="small" color={colors.white}>
          {membership.status === 'pending'
            ? 'Our team will call you to complete payment and activate your plan.'
            : `Renews on ${formatDateMedium(membership.renewsOn)}`}
        </AppText>
      </View>

      {membership.pendingChange && (
        <View style={styles.notice}>
          <AppText variant="smallStrong" color={colors.accentText}>
            {`Change to ${getPlan(membership.pendingChange.planId).name} requested`}
          </AppText>
          <AppText variant="small">
            Our team will call you to confirm. Your current plan stays active until then.
          </AppText>
        </View>
      )}

      <SectionHeader title="This month’s visits" style={styles.section} />
      <AppText variant="small" color={colors.textSecondary} style={styles.sub}>
        {`Resets on ${formatDateMedium(cycleWindow.end)}`}
      </AppText>
      <Card padded={false}>
        {allowances.map(([serviceId, allowance], i) => {
          const used = Math.min(usage[serviceId] ?? 0, allowance);
          const left = allowance - used;
          const service = getService(serviceId);
          return (
            <PressableScale
              key={serviceId}
              onPress={() => navigation.navigate('BookingFlow', { serviceId })}
              scaleTo={0.99}
              accessibilityLabel={`${service.name}: ${left} of ${allowance} ${allowanceUnit(
                serviceId,
                allowance,
              )} left. Book`}
              style={[styles.usageRow, i < allowances.length - 1 && styles.divider]}
            >
              <ServiceIcon serviceId={serviceId} size={40} />
              <View style={styles.flex}>
                <View style={styles.usageTop}>
                  <AppText variant="bodyStrong" style={styles.flex} numberOfLines={1}>
                    {service.name}
                  </AppText>
                  <AppText variant="smallStrong" color={left ? colors.primaryText : colors.accentText}>
                    {`${left} of ${allowance} left`}
                  </AppText>
                </View>
                <View style={styles.track}>
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${(used / allowance) * 100}%`,
                        backgroundColor: left ? colors.primary : colors.accent,
                      },
                    ]}
                  />
                </View>
              </View>
            </PressableScale>
          );
        })}
      </Card>

      <SectionHeader title="Plan benefits" style={styles.section} />
      <Card style={styles.perks}>
        {plan.perks.map(perk => (
          <AppText key={perk} variant="bodyMedium">
            {`•  ${perk}`}
          </AppText>
        ))}
      </Card>

      <View style={styles.actions}>
        <Button
          title="Change plan"
          leftIcon={Repeat}
          variant="outline"
          onPress={() => navigation.navigate('Plans')}
        />
        <Button
          title="Talk to our team"
          leftIcon={Headset}
          variant="secondary"
          onPress={() => navigation.navigate('Support')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: {
    backgroundColor: colors.primaryStrong,
    borderRadius: radii.xxl,
    padding: spacing.xxl,
    gap: spacing.xs,
    overflow: 'hidden',
  },
  circle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.07)' },
  circleA: { width: 220, height: 220, right: -80, top: -80 },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  crown: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    marginTop: spacing.lg,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  section: { marginTop: spacing.xxl },
  sub: { marginTop: -spacing.sm, marginBottom: spacing.md },
  usageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  usageTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary50,
    overflow: 'hidden',
  },
  fill: { height: 8, borderRadius: 4 },
  perks: { gap: spacing.sm },
  actions: { gap: spacing.md, marginTop: spacing.xxl },
});
