import { Check } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  allowanceUnit,
  planPrice,
  yearlySavings,
  type Plan,
} from '../data/plans';
import { getService } from '../data/services';
import { colors, radii, spacing } from '../theme';
import type { BillingCycle, ServiceId } from '../types/models';
import { formatINR } from '../utils/format';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

export function PlanPrice({
  plan,
  cycle,
  size = 'lg',
}: {
  plan: Plan;
  cycle: BillingCycle;
  size?: 'lg' | 'sm';
}) {
  const price = planPrice(plan, cycle);
  return (
    <View>
      <View style={styles.priceRow}>
        <AppText variant={size === 'lg' ? 'display' : 'h2'}>{formatINR(price)}</AppText>
        <AppText variant="smallMedium" color={colors.textSecondary}>
          {cycle === 'monthly' ? '/month' : '/year'}
        </AppText>
      </View>
      {cycle === 'yearly' && (
        <AppText variant="captionStrong" color={colors.primaryText}>
          {`≈ ${formatINR(price / 12)}/month · You save ${formatINR(yearlySavings(plan))}`}
        </AppText>
      )}
    </View>
  );
}

export function allowanceLabel(serviceId: ServiceId, count: number): string {
  return `${count} ${allowanceUnit(serviceId, count)}/month`;
}

export function PlanCard({
  plan,
  cycle,
  isCurrent = false,
  isPending = false,
  onChoose,
}: {
  plan: Plan;
  cycle: BillingCycle;
  isCurrent?: boolean;
  isPending?: boolean;
  onChoose: () => void;
}) {
  const included = Object.entries(plan.allowances) as [ServiceId, number][];
  return (
    <Card style={[styles.card, plan.popular && styles.popular]}>
      {plan.popular && (
        <View style={styles.ribbon}>
          <AppText variant="captionStrong" color={colors.textOnAccent}>
            Most popular
          </AppText>
        </View>
      )}
      <View style={styles.header}>
        <AppText variant="h2" accessibilityRole="header">
          {plan.name}
        </AppText>
        <AppText variant="small" color={colors.textSecondary}>
          {plan.tagline}
        </AppText>
      </View>
      <PlanPrice plan={plan} cycle={cycle} />
      <View style={styles.divider} />
      <View style={styles.features}>
        {included.map(([serviceId, count]) => (
          <Feature
            key={serviceId}
            text={getService(serviceId).name}
            detail={allowanceLabel(serviceId, count)}
          />
        ))}
        {plan.perks.map(perk => (
          <Feature key={perk} text={perk} />
        ))}
      </View>
      <Button
        title={
          isCurrent
            ? isPending
              ? 'Requested'
              : 'Your current plan'
            : `Choose ${plan.name}`
        }
        variant={plan.popular ? 'cta' : 'outline'}
        disabled={isCurrent}
        onPress={onChoose}
        style={styles.cta}
      />
    </Card>
  );
}

function Feature({ text, detail }: { text: string; detail?: string }) {
  return (
    <View style={styles.feature}>
      <View style={styles.check}>
        <Check size={14} color={colors.primaryText} strokeWidth={3} />
      </View>
      <AppText variant="small" style={styles.flex}>
        {text}
        {detail ? (
          <AppText variant="smallStrong" color={colors.text}>
            {`  ·  ${detail}`}
          </AppText>
        ) : null}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    padding: spacing.xl,
    gap: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  popular: { borderWidth: 2, borderColor: colors.primary },
  ribbon: {
    position: 'absolute',
    top: -12,
    right: spacing.xl,
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  header: { gap: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  features: { gap: spacing.md },
  feature: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -1,
  },
  cta: { marginTop: spacing.xs },
});
