import {
  Bell,
  BellRing,
  CalendarCheck,
  Crown,
  FileText,
  Gift,
  Info,
  type LucideIcon,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import {
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '../../api/client';
import {
  AppText,
  EmptyState,
  ErrorState,
  Header,
  ListSkeleton,
} from '../../components';
import type { TabScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, gutter, maxContentWidth, serviceTints, spacing } from '../../theme';
import type { AppNotification, NotificationKind } from '../../types/models';
import { dayDiff, formatTimeAgo } from '../../utils/format';

const KIND_STYLE: Record<NotificationKind, { icon: LucideIcon; bg: string; fg: string }> = {
  booking: { icon: CalendarCheck, ...serviceTints.green },
  reminder: { icon: BellRing, ...serviceTints.amber },
  membership: { icon: Crown, ...serviceTints.amber },
  offer: { icon: Gift, ...serviceTints.rose },
  report: { icon: FileText, ...serviceTints.sky },
  general: { icon: Info, ...serviceTints.slate },
};

export function NotificationsScreen({ navigation }: TabScreenProps<'NotificationsTab'>) {
  const insets = useSafeAreaInsets();
  const data = useAppData();
  const { showToast } = useToast();

  const sections = useMemo(() => {
    const now = new Date();
    const today = data.notifications.filter(n => dayDiff(new Date(n.createdAt), now) === 0);
    const earlier = data.notifications.filter(n => dayDiff(new Date(n.createdAt), now) !== 0);
    return [
      { title: 'Today', data: today },
      { title: 'Earlier', data: earlier },
    ].filter(s => s.data.length > 0);
  }, [data.notifications]);

  const open = (n: AppNotification) => {
    data.markNotificationRead(n.id);
    if (n.bookingId && data.bookings.some(b => b.id === n.bookingId)) {
      navigation.navigate('BookingDetails', { bookingId: n.bookingId });
    } else if (n.kind === 'membership') {
      navigation.navigate('Membership');
    } else if (n.kind === 'offer') {
      navigation.navigate('Plans');
    }
  };

  const markAll = () => {
    data
      .markAllNotificationsRead()
      .then(() => showToast('All caught up'))
      .catch(e => showToast(errorMessage(e), 'error'));
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Header
        variant="large"
        title="Notifications"
        subtitle={data.unreadCount ? `${data.unreadCount} unread` : 'You’re all caught up'}
        right={
          data.unreadCount > 0 ? (
            <Pressable
              onPress={markAll}
              hitSlop={10}
              accessibilityRole="button"
              style={styles.markAll}
            >
              <AppText variant="smallStrong" color={colors.primaryText}>
                Mark all read
              </AppText>
            </Pressable>
          ) : undefined
        }
      />
      {data.status === 'loading' ? (
        <View style={styles.content}>
          <ListSkeleton rows={4} />
        </View>
      ) : data.status === 'error' ? (
        <ErrorState message={data.error ?? undefined} onRetry={data.reload} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={n => n.id}
          contentContainerStyle={[styles.content, styles.list]}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={data.refreshing}
              onRefresh={() => data.refresh().catch(e => showToast(errorMessage(e), 'error'))}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderSectionHeader={({ section }) => (
            <AppText variant="smallStrong" color={colors.textSecondary} style={styles.sectionTitle}>
              {section.title}
            </AppText>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={Bell}
              title="You’re all caught up"
              message="We’ll let you know about bookings, reminders and updates here."
            />
          }
          renderItem={({ item }) => <NotificationRow item={item} onPress={() => open(item)} />}
        />
      )}
    </View>
  );
}

function NotificationRow({ item, onPress }: { item: AppNotification; onPress: () => void }) {
  const kind = KIND_STYLE[item.kind];
  const Icon = kind.icon;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.read ? '' : 'Unread. '}${item.title}. ${item.body}. ${formatTimeAgo(
        item.createdAt,
      )}`}
      style={({ pressed }) => [styles.row, !item.read && styles.unread, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: kind.bg }]}>
        <Icon size={20} color={kind.fg} />
      </View>
      <View style={styles.flex}>
        <View style={styles.titleRow}>
          <AppText variant={item.read ? 'bodyMedium' : 'bodyStrong'} style={styles.flex}>
            {item.title}
          </AppText>
          {!item.read && <View style={styles.dot} />}
        </View>
        <AppText variant="small" color={colors.textSecondary}>
          {item.body}
        </AppText>
        <AppText variant="caption" color={colors.textMuted} style={styles.time}>
          {formatTimeAgo(item.createdAt)}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: gutter,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
  },
  list: { paddingBottom: spacing.xxxl, flexGrow: 1 },
  markAll: { paddingVertical: spacing.sm },
  sectionTitle: { marginTop: spacing.md, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: 18,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },
  unread: { backgroundColor: '#F1F9F3', borderWidth: 1, borderColor: colors.primary100 },
  pressed: { opacity: 0.7 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  time: { marginTop: spacing.xs },
});
