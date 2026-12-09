import { ArrowRight, Check } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  allowanceLabel,
  AppText,
  BottomBar,
  Button,
  Card,
  Header,
  PlanPrice,
  Screen,
  SectionHeader,
} from '../../components';
import { getPlan, planPrice } from '../../data/plans';
import { getService } from '../../data/services';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, radii, spacing } from '../../theme';
import type { ServiceId } from '../../types/models';
import { formatINR } from '../../utils/format';

const NEXT_STEPS = [
  {
    title: 'We call you within 24 hours',
    body: 'A Care Your Home advisor confirms your plan and answers any questions.',
  },
  {
    title: 'Pay securely with our team',
    body: 'UPI, card or bank transfer — nothing is charged in the app.',
  },
  {
    title: 'Start booking visits',
    body: 'Your plan is activated and your monthly visits are ready to book.',
  },
];

export function PlanSummaryScreen({ route, navigation }: RootScreenProps<'PlanSummary'>) {
  const { planId, cycle } = route.params;
  const plan = getPlan(planId);
  const { membership, requestMembership } = useAppData();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const isChange = !!membership && membership.status === 'active';
  const current = membership ? getPlan(membership.planId) : null;
  const price = planPrice(plan, cycle);
  const included = Object.entries(plan.allowances) as [ServiceId, number][];

  const submit = async () => {
    setSubmitting(true);
    setError(undefined);
    try {
      await requestMembership(planId, cycle);
      navigation.replace('PlanConfirmation', { planId, cycle, isChange });
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  };

  return (
    <Screen
      header={<Header title="Review plan" />}
      footer={
        <BottomBar>
          {!!error && (
            <AppText variant="small" color={colors.error} align="center">
              {error}
            </AppText>
          )}
          <View style={styles.totalRow}>
            <AppText variant="small" color={colors.textSecondary}>
              {cycle === 'monthly' ? 'Billed monthly' : 'Billed yearly'}
            </AppText>
            <AppText variant="h3">
              {`${formatINR(price)}${cycle === 'monthly' ? '/month' : '/year'}`}
            </AppText>
          </View>
          <Button
            title={isChange ? 'Request plan change' : 'Request membership'}
            onPress={submit}
            loading={submitting}
          />
        </BottomBar>
      }
    >
      {isChange && current && (
        <View style={styles.change}>
          <View style={styles.changeSide}>
            <AppText variant="caption" color={colors.textSecondary}>
              Current
            </AppText>
            <AppText variant="bodyStrong">{`${current.name} · ${membership!.cycle}`}</AppText>
          </View>
          <ArrowRight size={20} color={colors.primaryText} />
          <View style={styles.changeSide}>
            <AppText variant="caption" color={colors.textSecondary}>
              New
            </AppText>
            <AppText variant="bodyStrong" color={colors.primaryText}>
              {`${plan.name} · ${cycle}`}
            </AppText>
          </View>
        </View>
      )}

      <Card style={styles.card}>
        <View>
          <AppText variant="h1">{plan.name}</AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {plan.tagline}
          </AppText>
        </View>
        <PlanPrice plan={plan} cycle={cycle} />
        <View style={styles.divider} />
        {included.map(([serviceId, count]) => (
          <View key={serviceId} style={styles.feature}>
            <Check size={18} color={colors.primary} strokeWidth={2.6} />
            <AppText variant="bodyMedium" style={styles.flex}>
              {getService(serviceId).name}
            </AppText>
            <AppText variant="smallStrong" color={colors.textSecondary}>
              {allowanceLabel(serviceId, count)}
            </AppText>
          </View>
        ))}
        {plan.perks.map(perk => (
          <View key={perk} style={styles.feature}>
            <Check size={18} color={colors.primary} strokeWidth={2.6} />
            <AppText variant="bodyMedium" style={styles.flex}>
              {perk}
            </AppText>
          </View>
        ))}
      </Card>

      <SectionHeader title="What happens next" style={styles.section} />
      <View style={styles.steps}>
        {NEXT_STEPS.map((step, i) => (
          <View key={step.title} style={styles.step}>
            <View style={styles.stepNum}>
              <AppText variant="smallStrong" color={colors.white}>
                {i + 1}
              </AppText>
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{step.title}</AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {step.body}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  change: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary50,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  changeSide: { flex: 1 },
  card: { gap: spacing.lg, padding: spacing.xl },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  feature: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  section: { marginTop: spacing.xxl },
  steps: { gap: spacing.lg },
  step: { flexDirection: 'row', gap: spacing.md },
  stepNum: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
});
