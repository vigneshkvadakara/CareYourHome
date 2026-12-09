import {
  CalendarDays,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react-native';
import React, { useCallback, useEffect } from 'react';
import { BackHandler, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  addressLines,
  AppText,
  bookingTitle,
  Button,
  Card,
  InfoRow,
  PressableScale,
  ServiceIcon,
  SuccessBurst,
} from '../../components';
import { getPlan } from '../../data/plans';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { colors, gutter, maxContentWidth, radii, spacing } from '../../theme';
import { callSupport, whatsappSupport } from '../../utils/contact';
import { formatDateLong } from '../../utils/format';
import { formatSlot } from '../../utils/slots';

export function BookingConfirmationScreen({
  route,
  navigation,
}: RootScreenProps<'BookingConfirmation'>) {
  const { bookingId, kind = 'booking' } = route.params;
  const insets = useSafeAreaInsets();
  const { bookings, membership } = useAppData();
  const booking = bookings.find(b => b.id === bookingId);

  const goHome = useCallback(() => {
    navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'HomeTab' } }] });
  }, [navigation]);

  const viewBooking = () => {
    navigation.reset({
      index: 1,
      routes: [
        { name: 'Main', params: { screen: 'BookingsTab', params: { segment: 'upcoming' } } },
        { name: 'BookingDetails', params: { bookingId } },
      ],
    });
  };

  // Android back goes home rather than to the finished form.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome();
      return true;
    });
    return () => sub.remove();
  }, [goHome]);

  if (!booking) {
    return null;
  }

  const { service, detail } = bookingTitle(booking);
  const confirmed = booking.status === 'confirmed';
  const isRequest = kind === 'request';
  const newPendingPlan =
    membership?.status === 'pending' && booking.coverage === 'plan' ? getPlan(membership.planId) : null;

  const title = isRequest
    ? 'Request received!'
    : confirmed
    ? 'Booking confirmed!'
    : 'Booking requested!';
  const message = isRequest
    ? `We’ll ${booking.contactPreference === 'whatsapp' ? 'WhatsApp' : 'call'} you shortly to understand your needs and share a quote.`
    : confirmed
    ? 'Your visit is scheduled. We’ll remind you before your professional arrives.'
    : 'Our team will call you shortly to confirm the details.';

  const share = () =>
    Share.share({
      message: `My Care Your Home booking ${booking.id}: ${service}${
        booking.date ? ` on ${formatDateLong(booking.date)}, ${formatSlot(booking.slotId)}` : ''
      }.`,
    });

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <SuccessBurst tone={confirmed ? 'green' : 'amber'} />
          <AppText variant="display" align="center" accessibilityRole="header">
            {title}
          </AppText>
          <AppText variant="body" align="center" color={colors.textSecondary}>
            {message}
          </AppText>
        </View>

        <Card style={styles.card}>
          <View style={styles.idRow}>
            <View>
              <AppText variant="caption" color={colors.textSecondary}>
                {isRequest ? 'Request ID' : 'Booking ID'}
              </AppText>
              <AppText variant="h3" selectable>
                {booking.id}
              </AppText>
            </View>
            <PressableScale
              onPress={share}
              accessibilityLabel="Share booking details"
              style={styles.shareBtn}
            >
              <Share2 size={18} color={colors.primaryText} />
              <AppText variant="smallStrong" color={colors.primaryText}>
                Share
              </AppText>
            </PressableScale>
          </View>
          <View style={styles.serviceRow}>
            <ServiceIcon serviceId={booking.serviceId} size={44} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{service}</AppText>
              {!!detail && (
                <AppText variant="small" color={colors.textSecondary}>
                  {detail}
                </AppText>
              )}
            </View>
          </View>
          <InfoRow
            icon={CalendarDays}
            label="Date"
            value={booking.date ? formatDateLong(booking.date) : 'We’ll agree a date on the call'}
          />
          {!isRequest && (
            <InfoRow icon={Clock} label="Time" value={formatSlot(booking.slotId)} />
          )}
          <InfoRow
            icon={MapPin}
            label={booking.address.label}
            value={addressLines(booking.address)}
            last
          />
        </Card>

        {newPendingPlan && (
          <View style={styles.notice}>
            <AppText variant="smallStrong" color={colors.accentText}>
              {`${newPendingPlan.name} membership requested`}
            </AppText>
            <AppText variant="small" color={colors.text}>
              Our team will call you to complete payment and activate your plan. No payment is needed in the app.
            </AppText>
          </View>
        )}

        <View style={styles.actions}>
          <Button title={isRequest ? 'View request' : 'View booking'} onPress={viewBooking} />
          <Button title="Back to home" variant="outline" onPress={goHome} />
        </View>

        <AppText variant="smallStrong" align="center" color={colors.textSecondary} style={styles.helpLabel}>
          Questions? We’re here to help
        </AppText>
        <View style={styles.helpRow}>
          <Button
            title="Call us"
            leftIcon={Phone}
            variant="secondary"
            size="md"
            onPress={callSupport}
            style={styles.flex}
          />
          <Button
            title="WhatsApp"
            leftIcon={MessageCircle}
            variant="secondary"
            size="md"
            onPress={() => whatsappSupport(`Hi, I have a question about booking ${booking.id}`)}
            style={styles.flex}
          />
        </View>
      </ScrollView>
    </View>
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
  hero: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xl },
  card: { gap: spacing.xs },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary50,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    minHeight: 40,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  notice: {
    marginTop: spacing.lg,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  actions: { gap: spacing.md, marginTop: spacing.xxl },
  helpLabel: { marginTop: spacing.xxl, marginBottom: spacing.md },
  helpRow: { flexDirection: 'row', gap: spacing.md },
});
