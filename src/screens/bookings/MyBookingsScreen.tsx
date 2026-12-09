import { CalendarDays, CircleCheck, CircleX } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '../../api/client';
import {
  BookingCard,
  EmptyState,
  ErrorState,
  Header,
  ListSkeleton,
  SegmentedControl,
} from '../../components';
import type { TabScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, gutter, maxContentWidth, spacing } from '../../theme';
import {
  cancelledBookings,
  completedBookings,
  upcomingBookings,
} from '../../utils/bookings';

type Segment = 'upcoming' | 'completed' | 'cancelled';

const EMPTY = {
  upcoming: {
    icon: CalendarDays,
    title: 'No upcoming visits',
    message: 'When you book a service, it will show up here.',
  },
  completed: {
    icon: CircleCheck,
    title: 'No completed visits yet',
    message: 'Your service history and reports will appear here.',
  },
  cancelled: {
    icon: CircleX,
    title: 'No cancelled bookings',
    message: 'Bookings you cancel will be listed here.',
  },
};

export function MyBookingsScreen({ navigation, route }: TabScreenProps<'BookingsTab'>) {
  const insets = useSafeAreaInsets();
  const data = useAppData();
  const { showToast } = useToast();
  const [segment, setSegment] = useState<Segment>(route.params?.segment ?? 'upcoming');

  useEffect(() => {
    if (route.params?.segment) {
      setSegment(route.params.segment);
    }
  }, [route.params?.segment]);

  const lists = useMemo(
    () => ({
      upcoming: upcomingBookings(data.bookings),
      completed: completedBookings(data.bookings),
      cancelled: cancelledBookings(data.bookings),
    }),
    [data.bookings],
  );
  const items = lists[segment];
  const empty = EMPTY[segment];

  const onRefresh = () => {
    data.refresh().catch(e => showToast(errorMessage(e), 'error'));
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Header variant="large" title="My bookings" subtitle="Track and manage your visits" />
      <View style={styles.segments}>
        <SegmentedControl
          segments={[
            { value: 'upcoming', label: `Upcoming${lists.upcoming.length ? ` (${lists.upcoming.length})` : ''}` },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
          value={segment}
          onChange={setSegment}
        />
      </View>
      {data.status === 'loading' ? (
        <View style={styles.content}>
          <ListSkeleton rows={3} />
        </View>
      ) : data.status === 'error' ? (
        <ErrorState message={data.error ?? undefined} onRetry={data.reload} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={b => b.id}
          contentContainerStyle={[styles.content, styles.list]}
          ItemSeparatorComponent={Separator}
          refreshControl={
            <RefreshControl
              refreshing={data.refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={empty.icon}
              title={empty.title}
              message={empty.message}
              actionLabel={segment === 'upcoming' ? 'Book a service' : undefined}
              onAction={() => navigation.navigate('ServicesTab')}
            />
          }
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onPress={() => navigation.navigate('BookingDetails', { bookingId: item.id })}
            />
          )}
        />
      )}
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  segments: {
    paddingHorizontal: gutter,
    marginBottom: spacing.lg,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
  content: {
    paddingHorizontal: gutter,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
  list: { paddingBottom: spacing.xxxl, flexGrow: 1 },
  separator: { height: spacing.md },
});
