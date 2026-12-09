import { BadgeCheck, Clock, Wallet } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AccordionItem,
  AppText,
  Card,
  FadeIn,
  Header,
  PlanCard,
  Screen,
  SectionHeader,
  SegmentedControl,
} from '../../components';
import { getPlan, PLANS, YEARLY_SAVINGS_PERCENT } from '../../data/plans';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, radii, spacing } from '../../theme';
import type { BillingCycle } from '../../types/models';

const PROMISES = [
  { icon: BadgeCheck, text: 'Verified, background-checked professionals' },
  { icon: Wallet, text: 'No payment in the app — pay our team when they call' },
  { icon: Clock, text: 'Change or cancel your plan anytime' },
];

const FAQS = [
  {
    q: 'How do I pay for my membership?',
    a: 'After you request a plan, our team calls you within 24 hours to complete payment by UPI, card or bank transfer and activate your membership.',
  },
  {
    q: 'What if I need more visits than my plan includes?',
    a: 'You can still book. Our team confirms any extra charges before the visit, or you can upgrade your plan.',
  },
  {
    q: 'Do unused visits carry over?',
    a: 'Visits reset every month on your plan start date and don’t carry over.',
  },
];

export function PlansScreen({ navigation }: RootScreenProps<'Plans'>) {
  const { membership } = useAppData();
  const [cycle, setCycle] = useState<BillingCycle>(membership?.cycle ?? 'monthly');
  const pendingChange = membership?.pendingChange;

  return (
    <Screen header={<Header title="Membership plans" />}>
      <View style={styles.intro}>
        <AppText variant="h1" accessibilityRole="header">
          One membership,{'\n'}complete care
        </AppText>
        <AppText variant="body" color={colors.textSecondary}>
          Choose the plan that fits your home and family. Monthly visits are included.
        </AppText>
      </View>

      <SegmentedControl
        segments={[
          { value: 'monthly', label: 'Monthly' },
          { value: 'yearly', label: 'Yearly', badge: `Save ${YEARLY_SAVINGS_PERCENT}%` },
        ]}
        value={cycle}
        onChange={setCycle}
      />

      {pendingChange && (
        <View style={styles.pending}>
          <AppText variant="smallStrong" color={colors.accentText}>
            {`Change to ${getPlan(pendingChange.planId).name} (${pendingChange.cycle}) requested`}
          </AppText>
          <AppText variant="small" color={colors.text}>
            Our team will call you to confirm. Your current plan stays active until then.
          </AppText>
        </View>
      )}

      <View style={styles.plans}>
        {PLANS.map((plan, i) => (
          <FadeIn key={plan.id} delay={i * 80}>
            <PlanCard
              plan={plan}
              cycle={cycle}
              isCurrent={membership?.planId === plan.id && membership.cycle === cycle}
              isPending={membership?.status === 'pending'}
              onChoose={() => navigation.navigate('PlanSummary', { planId: plan.id, cycle })}
            />
          </FadeIn>
        ))}
      </View>

      <SectionHeader title="Every plan includes" style={styles.section} />
      <Card style={styles.promises}>
        {PROMISES.map(({ icon: Icon, text }) => (
          <View key={text} style={styles.promise}>
            <View style={styles.promiseIcon}>
              <Icon size={18} color={colors.primaryText} />
            </View>
            <AppText variant="bodyMedium" style={styles.flex}>
              {text}
            </AppText>
          </View>
        ))}
      </Card>

      <SectionHeader title="Questions" style={styles.section} />
      <Card padded={false}>
        {FAQS.map((faq, i) => (
          <AccordionItem key={faq.q} title={faq.q} last={i === FAQS.length - 1}>
            <AppText variant="small" color={colors.textSecondary}>
              {faq.a}
            </AppText>
          </AccordionItem>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: { gap: spacing.sm, marginBottom: spacing.xl },
  pending: {
    marginTop: spacing.lg,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  plans: { gap: spacing.xxl, marginTop: spacing.xxl },
  section: { marginTop: spacing.xxl },
  promises: { gap: spacing.lg },
  promise: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  promiseIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
