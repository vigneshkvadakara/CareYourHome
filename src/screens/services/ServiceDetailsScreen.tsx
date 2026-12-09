import {
  CalendarPlus,
  CircleCheck,
  Clock,
  Crown,
  Phone,
} from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AccordionItem,
  AppText,
  BottomBar,
  Button,
  Card,
  Header,
  IconButton,
  Screen,
  SectionHeader,
  ServiceIcon,
  StatusPill,
} from '../../components';
import { allowanceUnit, plansIncluding } from '../../data/plans';
import { getService } from '../../data/services';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, radii, serviceTints, spacing } from '../../theme';
import { getCoverage } from '../../utils/coverage';
import { callSupport } from '../../utils/contact';

export function ServiceDetailsScreen({
  route,
  navigation,
}: RootScreenProps<'ServiceDetails'>) {
  const service = getService(route.params.serviceId);
  const tint = serviceTints[service.tint];
  const { membership, bookings } = useAppData();
  const coverage = getCoverage(service.id, membership, bookings);
  const plans = plansIncluding(service.id);

  const book = () => navigation.navigate('BookingFlow', { serviceId: service.id });

  return (
    <Screen
      header={<Header title={service.name} />}
      footer={
        <BottomBar>
          <View style={styles.footerRow}>
            <IconButton
              icon={Phone}
              variant="tinted"
              color={colors.primaryText}
              size={56}
              accessibilityLabel="Call Care Your Home"
              onPress={callSupport}
            />
            <Button
              title="Book now"
              leftIcon={CalendarPlus}
              onPress={book}
              style={styles.flex}
              testID="service-book-now"
            />
          </View>
        </BottomBar>
      }
    >
      <View style={[styles.hero, { backgroundColor: tint.bg }]}>
        <View style={styles.heroIcon}>
          <ServiceIcon serviceId={service.id} size={64} />
        </View>
        <AppText variant="display">{service.name}</AppText>
        <AppText variant="body" color={colors.text}>
          {service.description}
        </AppText>
      </View>

      {/* Membership coverage */}
      <Card style={styles.coverage}>
        <View style={styles.coverageRow}>
          <Crown size={20} color={colors.accentText} />
          <AppText variant="bodyStrong" style={styles.flex}>
            {coverage.kind === 'covered'
              ? `Included in your ${coverage.plan.name} plan`
              : coverage.kind === 'exhausted'
              ? `You’ve used this month’s ${service.name.toLowerCase()} visits`
              : coverage.kind === 'notInTier'
              ? `Not included in your ${coverage.plan.name} plan`
              : 'Included in these memberships'}
          </AppText>
        </View>
        {coverage.kind === 'covered' && (
          <AppText variant="small" color={colors.textSecondary}>
            {`${coverage.remaining} of ${coverage.allowance} ${allowanceUnit(
              service.id,
              coverage.allowance,
            )} left this month.`}
          </AppText>
        )}
        {coverage.kind === 'exhausted' && (
          <AppText variant="small" color={colors.textSecondary}>
            You can still book — our team will confirm any extra charges first, or upgrade your plan.
          </AppText>
        )}
        <View style={styles.planChips}>
          {plans.map(p => (
            <StatusPill
              key={p.id}
              label={`${p.name} · ${p.allowances[service.id]}/mo`}
              tone={membership?.planId === p.id ? 'success' : 'neutral'}
            />
          ))}
        </View>
        {(coverage.kind === 'noMembership' || coverage.kind === 'notInTier') && (
          <Button
            title={coverage.kind === 'notInTier' ? 'See upgrade options' : 'Compare plans'}
            variant="secondary"
            size="sm"
            onPress={() => navigation.navigate('Plans')}
          />
        )}
      </Card>

      <SectionHeader title="What’s included" style={styles.section} />
      <Card padded={false}>
        {service.subServices.map((sub, i) => (
          <View
            key={sub.id}
            style={[styles.sub, i < service.subServices.length - 1 && styles.divider]}
          >
            <CircleCheck size={20} color={colors.primary} style={styles.subIcon} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{sub.name}</AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {sub.description}
              </AppText>
              {!!sub.duration && (
                <View style={styles.duration}>
                  <Clock size={14} color={colors.textMuted} />
                  <AppText variant="caption" color={colors.textMuted}>
                    {sub.duration}
                  </AppText>
                </View>
              )}
            </View>
          </View>
        ))}
      </Card>

      <SectionHeader title="Why families trust us" style={styles.section} />
      <View style={styles.highlights}>
        {service.highlights.map(h => (
          <View key={h} style={styles.highlight}>
            <View style={styles.dot} />
            <AppText variant="bodyMedium" style={styles.flex}>
              {h}
            </AppText>
          </View>
        ))}
      </View>

      <SectionHeader title="How it works" style={styles.section} />
      <View style={styles.steps}>
        {service.howItWorks.map((step, i) => (
          <View key={step.title} style={styles.step}>
            <View style={styles.stepNum}>
              <AppText variant="smallStrong" color={colors.white}>
                {i + 1}
              </AppText>
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{step.title}</AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {step.description}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      {service.faqs.length > 0 && (
        <>
          <SectionHeader title="Questions" style={styles.section} />
          <Card padded={false}>
            {service.faqs.map((faq, i) => (
              <AccordionItem
                key={faq.question}
                title={faq.question}
                last={i === service.faqs.length - 1}
              >
                <AppText variant="small" color={colors.textSecondary}>
                  {faq.answer}
                </AppText>
              </AccordionItem>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footerRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  hero: {
    borderRadius: radii.xxl,
    padding: spacing.xxl,
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  heroIcon: {
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 6,
    marginBottom: spacing.xs,
  },
  coverage: { marginTop: spacing.lg, gap: spacing.md },
  coverageRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  planChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  section: { marginTop: spacing.xxl },
  sub: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg },
  subIcon: { marginTop: 2 },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  duration: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.xs },
  highlights: { gap: spacing.md },
  highlight: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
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
});
