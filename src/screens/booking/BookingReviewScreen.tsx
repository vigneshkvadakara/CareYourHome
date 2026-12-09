import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  CalendarDays,
  CircleAlert,
  ClipboardList,
  Clock,
  Crown,
  MapPin,
  MessageSquareText,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  addressLines,
  AppText,
  Button,
  Card,
  InfoRow,
  PlanPrice,
  RadioCard,
  SectionHeader,
  SegmentedControl,
} from '../../components';
import {
  allowanceUnit,
  getPlan,
  planPrice,
  YEARLY_SAVINGS_PERCENT,
} from '../../data/plans';
import { getService, getSubService, questionsFor } from '../../data/services';
import type { BookingStepProps, RootStackParamList } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { composeInstructions } from '../../store/bookingDraft';
import { useBookingDraft } from '../../store/BookingDraftProvider';
import { colors, radii, spacing } from '../../theme';
import type { BillingCycle, PlanId } from '../../types/models';
import { getCoverage } from '../../utils/coverage';
import { formatDateLong, formatINR, parseISODate } from '../../utils/format';
import { formatSlot } from '../../utils/slots';
import { BookingStepLayout } from './BookingStepLayout';

export function BookingReviewScreen({
  navigation,
}: BookingStepProps<'BookingReview'>) {
  const { draft } = useBookingDraft();
  const { addresses, membership, bookings, createBooking } = useAppData();
  const service = getService(draft.serviceId);
  const sub = getSubService(draft.serviceId, draft.subServiceId);
  const address = addresses.find(a => a.id === draft.addressId);

  const coverage = useMemo(
    () =>
      getCoverage(
        draft.serviceId,
        membership,
        bookings,
        draft.date ? parseISODate(draft.date) : new Date(),
      ),
    [draft.serviceId, draft.date, membership, bookings],
  );

  const eligible = coverage.kind === 'noMembership' ? coverage.eligiblePlans : [];
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [planId, setPlanId] = useState<PlanId | undefined>(
    () => (eligible.find(p => p.popular) ?? eligible[0])?.id,
  );
  const [acceptExtra, setAcceptExtra] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const needsExtraConsent =
    coverage.kind === 'exhausted' || coverage.kind === 'notInTier';
  const canConfirm =
    !!address &&
    !!draft.date &&
    !!draft.slotId &&
    (coverage.kind !== 'noMembership' || !!planId) &&
    (!needsExtraConsent || acceptExtra);

  const answers = questionsFor(service, draft.subServiceId)
    .map(q => draft.answers[q.id])
    .filter(Boolean)
    .join(' · ');
  const instructions = composeInstructions(draft);

  const confirm = async () => {
    if (!canConfirm || !address || !draft.date || !draft.slotId) {
      return;
    }
    setSubmitting(true);
    setError(undefined);
    try {
      const { booking } = await createBooking({
        serviceId: draft.serviceId,
        subServiceId: draft.subServiceId,
        answers: draft.answers,
        date: draft.date,
        slotId: draft.slotId,
        addressId: address.id,
        instructions,
        coverage: needsExtraConsent ? 'extra' : 'plan',
        planSelection:
          coverage.kind === 'noMembership' && planId ? { planId, cycle } : undefined,
      });
      // Replace the whole booking flow so "back" can't return to a submitted form.
      navigation
        .getParent<NativeStackNavigationProp<RootStackParamList>>()
        ?.replace('BookingConfirmation', { bookingId: booking.id });
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  };

  return (
    <BookingStepLayout
      step={3}
      ctaTitle="Confirm booking"
      ctaDisabled={!canConfirm}
      ctaLoading={submitting}
      onCta={confirm}
      footerExtra={
        error ? (
          <View style={styles.error} accessibilityLiveRegion="assertive">
            <CircleAlert size={18} color={colors.error} />
            <AppText variant="small" color={colors.error} style={styles.flex}>
              {`${error} Tap “Confirm booking” to try again.`}
            </AppText>
          </View>
        ) : null
      }
    >
      <SectionHeader title="Review your booking" />
      <Card style={styles.summary}>
        <InfoRow
          icon={service.icon}
          label="Service"
          value={`${service.name}${sub ? ` · ${sub.name}` : ''}`}
          onEdit={() => navigation.popTo('BookingDetailsStep')}
        />
        {!!answers && (
          <InfoRow
            icon={ClipboardList}
            label="Details"
            value={answers}
            onEdit={() => navigation.popTo('BookingDetailsStep')}
          />
        )}
        <InfoRow
          icon={CalendarDays}
          label="Date"
          value={draft.date ? formatDateLong(draft.date) : '—'}
          onEdit={() => navigation.popTo('BookingSchedule')}
        />
        <InfoRow
          icon={Clock}
          label="Time"
          value={formatSlot(draft.slotId)}
          onEdit={() => navigation.popTo('BookingSchedule')}
        />
        <InfoRow
          icon={MapPin}
          label={address ? address.label : 'Address'}
          value={address ? addressLines(address) : 'Please choose an address'}
          onEdit={() => navigation.popTo('BookingAddress')}
          last={!instructions}
        />
        {!!instructions && (
          <InfoRow
            icon={MessageSquareText}
            label="Special instructions"
            value={instructions}
            onEdit={() => navigation.popTo('BookingAddress')}
            last
          />
        )}
      </Card>

      {/* Membership coverage */}
      {coverage.kind === 'covered' && (
        <View style={[styles.coverage, styles.covered]}>
          <View style={styles.coverageTitle}>
            <Crown size={20} color={colors.primaryText} />
            <AppText variant="bodyStrong" color={colors.primaryText} style={styles.flex}>
              {`Included in your ${coverage.plan.name} plan`}
            </AppText>
          </View>
          <AppText variant="small" color={colors.text}>
            {`This visit uses 1 of your ${coverage.remaining} remaining ${service.name.toLowerCase()} ${allowanceUnit(
              service.id,
              coverage.remaining,
            )} this month. Nothing to pay now.`}
          </AppText>
          {coverage.pendingActivation && (
            <AppText variant="small" color={colors.textSecondary}>
              Your plan is awaiting activation, so we’ll confirm this visit as soon as it’s active.
            </AppText>
          )}
        </View>
      )}

      {coverage.kind === 'noMembership' && (
        <View style={styles.planSection}>
          <SectionHeader title="Choose your membership" />
          <AppText variant="small" color={colors.textSecondary} style={styles.planIntro}>
            {`Visits are included in Care Your Home memberships. Pick the plan that suits you — this visit will be part of it.`}
          </AppText>
          <SegmentedControl
            segments={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly', badge: `-${YEARLY_SAVINGS_PERCENT}%` },
            ]}
            value={cycle}
            onChange={setCycle}
          />
          <View style={styles.planList} accessibilityRole="radiogroup">
            {eligible.map(plan => {
              const count = plan.allowances[service.id] ?? 0;
              return (
                <RadioCard
                  key={plan.id}
                  title={plan.popular ? `${plan.name}  ·  Most popular` : plan.name}
                  description={`${count} ${service.name.toLowerCase()} ${allowanceUnit(
                    service.id,
                    count,
                  )}/month + ${Object.keys(plan.allowances).length - 1} more services`}
                  selected={planId === plan.id}
                  onPress={() => setPlanId(plan.id)}
                  accessibilityLabel={`${plan.name}, ${formatINR(planPrice(plan, cycle))} per ${
                    cycle === 'monthly' ? 'month' : 'year'
                  }, ${count} ${service.name} ${allowanceUnit(service.id, count)} a month`}
                >
                  <View style={styles.planPrice}>
                    <PlanPrice plan={plan} cycle={cycle} size="sm" />
                  </View>
                </RadioCard>
              );
            })}
          </View>
          <View style={styles.payLater}>
            <AppText variant="smallStrong" color={colors.accentText}>
              No payment in the app
            </AppText>
            <AppText variant="small" color={colors.text}>
              {`Our team will call you to complete payment and activate your ${
                planId ? getPlan(planId).name : ''
              } membership. Your visit is confirmed once it’s active.`}
            </AppText>
          </View>
        </View>
      )}

      {needsExtraConsent && (
        <View style={[styles.coverage, styles.warning]}>
          <View style={styles.coverageTitle}>
            <CircleAlert size={20} color={colors.accentText} />
            <AppText variant="bodyStrong" style={styles.flex}>
              {coverage.kind === 'exhausted'
                ? `You’ve used this month’s ${service.name.toLowerCase()} ${allowanceUnit(
                    service.id,
                  )}`
                : `${service.name} isn’t in your ${coverage.plan.name} plan`}
            </AppText>
          </View>
          <AppText variant="small" color={colors.text}>
            You can still book this visit. Our team will call to confirm the charges before the visit — or upgrade your plan to include it.
          </AppText>
          <RadioCard
            title="Request this visit anyway"
            description="Charges confirmed by our team before the visit"
            selected={acceptExtra}
            onPress={() => setAcceptExtra(a => !a)}
          />
          <Button
            title="See upgrade options"
            variant="secondary"
            size="md"
            onPress={() => navigation.navigate('Plans')}
          />
        </View>
      )}

      <AppText variant="caption" color={colors.textSecondary} style={styles.terms}>
        Free cancellation or rescheduling up to 4 hours before your visit.
      </AppText>
    </BookingStepLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  summary: { paddingVertical: spacing.xs },
  coverage: {
    marginTop: spacing.xl,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  covered: { backgroundColor: colors.primary50 },
  warning: { backgroundColor: colors.accentSoft },
  coverageTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  planSection: { marginTop: spacing.xxl },
  planIntro: { marginTop: -spacing.sm, marginBottom: spacing.lg },
  planList: { gap: spacing.md, marginTop: spacing.lg },
  planPrice: { marginTop: spacing.md, paddingLeft: 0 },
  payLater: {
    marginTop: spacing.lg,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  terms: { marginTop: spacing.xl, textAlign: 'center' },
  error: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
});
