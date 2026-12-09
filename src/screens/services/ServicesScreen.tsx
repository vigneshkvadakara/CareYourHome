import { ChevronRight, Crown, Search } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  FadeIn,
  Header,
  IconButton,
  PressableScale,
  Screen,
  ServiceListCard,
} from '../../components';
import { getPlan, LOWEST_MONTHLY_PRICE } from '../../data/plans';
import { SERVICES, type ServiceCategory } from '../../data/services';
import type { TabScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, radii, spacing } from '../../theme';
import { formatINR } from '../../utils/format';

export function ServicesScreen({ navigation }: TabScreenProps<'ServicesTab'>) {
  const { membership } = useAppData();
  const plan = membership ? getPlan(membership.planId) : null;
  const coveredCount = plan ? Object.keys(plan.allowances).length : 0;

  const open = (service: ServiceCategory) =>
    service.bookable
      ? navigation.navigate('ServiceDetails', { serviceId: service.id })
      : navigation.navigate('OtherServiceRequest');
  const book = (service: ServiceCategory) =>
    service.bookable
      ? navigation.navigate('BookingFlow', { serviceId: service.id })
      : navigation.navigate('OtherServiceRequest');

  return (
    <Screen
      bottomInset={false}
      header={
        <Header
          variant="large"
          title="Our services"
          subtitle="Trusted care for your home and family"
          right={
            <IconButton
              icon={Search}
              accessibilityLabel="Search services"
              onPress={() => navigation.navigate('Search')}
            />
          }
        />
      }
    >
      <PressableScale
        onPress={() =>
          membership ? navigation.navigate('Membership') : navigation.navigate('Plans')
        }
        scaleTo={0.98}
        style={styles.banner}
        accessibilityLabel={
          plan
            ? `Your ${plan.name} plan covers ${coveredCount} services. View membership`
            : `Save with a membership. Plans from ${formatINR(LOWEST_MONTHLY_PRICE)} a month`
        }
      >
        <View style={styles.crown}>
          <Crown size={20} color={colors.accentText} />
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">
            {plan ? `Your ${plan.name} plan` : 'Save with a membership'}
          </AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {plan
              ? `Covers ${coveredCount} services with monthly visits`
              : `Monthly or yearly plans from ${formatINR(LOWEST_MONTHLY_PRICE)}/month`}
          </AppText>
        </View>
        <ChevronRight size={20} color={colors.textSecondary} />
      </PressableScale>

      <View style={styles.list}>
        {SERVICES.map((service, i) => (
          <FadeIn key={service.id} delay={i * 50}>
            <ServiceListCard
              service={service}
              onPress={() => open(service)}
              onBook={() => book(service)}
            />
          </FadeIn>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  crown: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { gap: spacing.lg },
});
