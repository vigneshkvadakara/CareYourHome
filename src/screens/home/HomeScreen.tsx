import {
  CalendarPlus,
  ChevronDown,
  Headset,
  MapPin,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  AppText,
  BookingCard,
  BookingCardSkeleton,
  Button,
  Card,
  EmergencyCard,
  ErrorState,
  FadeIn,
  IconButton,
  LogoMark,
  MembershipCard,
  Screen,
  SearchButton,
  SectionHeader,
  ServiceGridCard,
  ServiceWideCard,
  Skeleton,
  SkeletonGroup,
  TrustStrip,
} from '../../components';
import { SERVICES } from '../../data/services';
import type { TabScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { useAuth } from '../../store/AuthProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, gutter, maxContentWidth, radii, spacing } from '../../theme';
import { upcomingBookings } from '../../utils/bookings';
import { firstName, greeting } from '../../utils/format';
import { PlansBanner } from './PlansBanner';

const GRID_GAP = spacing.md;

export function HomeScreen({ navigation }: TabScreenProps<'HomeTab'>) {
  const { user } = useAuth();
  const data = useAppData();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();

  const columns = width >= 600 ? 3 : 2;
  const contentWidth = Math.min(width - gutter * 2, maxContentWidth - gutter * 2);
  // Floor and leave 1dp spare: an exact fit can wrap after pixel rounding.
  const tileWidth = Math.floor((contentWidth - GRID_GAP * (columns - 1)) / columns) - 1;

  const nextVisit = useMemo(() => upcomingBookings(data.bookings)[0], [data.bookings]);
  const gridServices = SERVICES.filter(s => s.id !== 'other');
  const other = SERVICES.find(s => s.id === 'other')!;
  const address = data.defaultAddress;
  const loading = data.status === 'loading';

  const onRefresh = () => {
    data.refresh().catch(e => showToast(errorMessage(e), 'error'));
  };

  return (
    <Screen
      bottomInset={false}
      onRefresh={onRefresh}
      refreshing={data.refreshing}
      testID="home-screen"
    >
      {/* Brand bar */}
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <LogoMark size={30} heartColor={colors.accent} />
          <AppText variant="h3" color={colors.primaryText}>
            Care Your Home
          </AppText>
        </View>
        <IconButton
          icon={Headset}
          accessibilityLabel="Contact support"
          onPress={() => navigation.navigate('Support')}
        />
      </View>

      {/* Greeting + location */}
      <FadeIn style={styles.greeting}>
        <AppText variant="h1" accessibilityRole="header">
          {`${greeting()}, ${firstName(user?.name ?? '') || 'there'}`}
        </AppText>
        <AppText variant="body" color={colors.textSecondary}>
          How can we care for your home today?
        </AppText>
        <Pressable
          onPress={() =>
            address
              ? navigation.navigate('SavedAddresses')
              : navigation.navigate('AddEditAddress')
          }
          accessibilityRole="button"
          accessibilityLabel={
            address
              ? `Service location: ${address.label}, ${address.city}. Change`
              : 'Add your service address'
          }
          style={styles.location}
        >
          <MapPin size={16} color={colors.primaryText} />
          <AppText variant="smallStrong" color={colors.primaryText} numberOfLines={1} style={styles.shrink}>
            {address ? `${address.label} · ${address.street}, ${address.city}` : 'Add your address'}
          </AppText>
          <ChevronDown size={16} color={colors.primaryText} />
        </Pressable>
      </FadeIn>

      <FadeIn delay={60}>
        <SearchButton onPress={() => navigation.navigate('Search')} />
      </FadeIn>

      {/* Hero: membership or plans banner */}
      <FadeIn delay={120} style={styles.section}>
        {loading ? (
          <SkeletonGroup>
            <Skeleton height={168} radius={radii.xl} />
          </SkeletonGroup>
        ) : data.membership ? (
          <MembershipCard
            membership={data.membership}
            bookings={data.bookings}
            onPress={() => navigation.navigate('Membership')}
          />
        ) : (
          <PlansBanner onPress={() => navigation.navigate('Plans')} />
        )}
      </FadeIn>

      {/* Services */}
      <FadeIn delay={180} style={styles.section}>
        <SectionHeader
          title="Our services"
          actionLabel="See all"
          onAction={() => navigation.navigate('ServicesTab')}
        />
        <View style={styles.grid}>
          {gridServices.map(service => (
            <ServiceGridCard
              key={service.id}
              service={service}
              style={{ width: tileWidth }}
              onPress={() =>
                navigation.navigate('ServiceDetails', { serviceId: service.id })
              }
            />
          ))}
        </View>
        <ServiceWideCard
          service={other}
          style={styles.wide}
          onPress={() => navigation.navigate('OtherServiceRequest')}
        />
      </FadeIn>

      {/* Upcoming */}
      <FadeIn delay={240} style={styles.section}>
        <SectionHeader
          title="Upcoming visit"
          actionLabel={nextVisit ? 'See all' : undefined}
          onAction={() => navigation.navigate('BookingsTab', { segment: 'upcoming' })}
        />
        {loading ? (
          <SkeletonGroup>
            <BookingCardSkeleton />
          </SkeletonGroup>
        ) : data.status === 'error' ? (
          <Card>
            <ErrorState compact message={data.error ?? undefined} onRetry={data.reload} />
          </Card>
        ) : nextVisit ? (
          <BookingCard
            booking={nextVisit}
            onPress={() =>
              navigation.navigate('BookingDetails', { bookingId: nextVisit.id })
            }
          />
        ) : (
          <Card style={styles.noVisit}>
            <AppText variant="bodyStrong">No visits scheduled</AppText>
            <AppText variant="small" color={colors.textSecondary}>
              Book a visit and it will appear here.
            </AppText>
          </Card>
        )}
        <Button
          title="Book a service"
          leftIcon={CalendarPlus}
          onPress={() => navigation.navigate('ServicesTab')}
          style={styles.bookCta}
          testID="home-book-service"
        />
      </FadeIn>

      <FadeIn delay={300} style={styles.section}>
        <TrustStrip />
      </FadeIn>
      <FadeIn delay={340} style={styles.sectionTight}>
        <EmergencyCard />
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  greeting: { gap: spacing.xs, marginBottom: spacing.lg },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs + 2,
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary50,
    borderRadius: radii.pill,
    maxWidth: '100%',
    minHeight: 40,
  },
  section: { marginTop: spacing.xxl },
  sectionTight: { marginTop: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GRID_GAP },
  wide: { marginTop: GRID_GAP },
  noVisit: { gap: spacing.xs },
  bookCta: { marginTop: spacing.lg },
});
