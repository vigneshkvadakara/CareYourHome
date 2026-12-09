import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  CircleAlert,
  ClipboardList,
  Clock,
  FileText,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Phone,
  SearchX,
  Star,
  UserRound,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  addressLines,
  AppText,
  Avatar,
  BookingStatusPill,
  bookingTitle,
  Button,
  Card,
  EmptyState,
  Header,
  InfoRow,
  Screen,
  SectionHeader,
  ServiceIcon,
  TextField,
} from '../../components';
import { questionsFor, getService } from '../../data/services';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, radii, spacing } from '../../theme';
import type { Booking, BookingStatus } from '../../types/models';
import { isUpcoming } from '../../utils/bookings';
import { callSupport, whatsappSupport } from '../../utils/contact';
import { formatDateLong, formatPhone, formatTimeAgo } from '../../utils/format';
import { formatSlot } from '../../utils/slots';

const STEPS: { status: BookingStatus; label: string }[] = [
  { status: 'pending', label: 'Request received' },
  { status: 'confirmed', label: 'Booking confirmed' },
  { status: 'assigned', label: 'Professional assigned' },
  { status: 'in_progress', label: 'Service in progress' },
  { status: 'completed', label: 'Completed' },
];

export function BookingDetailsScreen({ route, navigation }: RootScreenProps<'BookingDetails'>) {
  const { bookings, membership, cancelBooking, status } = useAppData();
  const { showToast } = useToast();
  const booking = bookings.find(b => b.id === route.params.bookingId);
  const [cancelling, setCancelling] = useState(false);

  if (!booking) {
    return (
      <Screen header={<Header title="Booking details" />}>
        {status !== 'loading' && (
          <EmptyState
            icon={SearchX}
            title="Booking not found"
            message="This booking may have been removed. Pull to refresh your bookings list."
            actionLabel="Go to my bookings"
            onAction={() => navigation.navigate('Main', { screen: 'BookingsTab' })}
          />
        )}
      </Screen>
    );
  }

  const { service, detail } = bookingTitle(booking);
  const upcoming = isUpcoming(booking);
  const answers = questionsFor(getService(booking.serviceId), booking.subServiceId)
    .map(q => booking.answers[q.id])
    .filter(Boolean)
    .join(' · ');

  const confirmCancel = () => {
    Alert.alert(
      'Cancel this booking?',
      booking.coverage === 'plan'
        ? 'The visit will be returned to your plan.'
        : 'You can book again anytime.',
      [
        { text: 'Keep booking', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: async () => {
            setCancelling(true);
            try {
              await cancelBooking(booking.id, 'Cancelled by customer');
              showToast('Booking cancelled');
            } catch (e) {
              showToast(errorMessage(e), 'error');
            } finally {
              setCancelling(false);
            }
          },
        },
      ],
    );
  };

  const pendingNote =
    booking.status !== 'pending'
      ? null
      : booking.serviceId === 'other'
      ? 'Our team will contact you to understand your needs and share a quote.'
      : booking.coverage === 'extra'
      ? 'This visit is outside your plan. Our team will call to confirm charges before confirming it.'
      : membership?.status === 'pending'
      ? 'We’ll confirm this visit as soon as your membership is activated.'
      : 'Our team is confirming your booking.';

  return (
    <Screen header={<Header title="Booking details" />}>
      <Card style={styles.top}>
        <View style={styles.topRow}>
          <ServiceIcon serviceId={booking.serviceId} size={56} />
          <View style={styles.flex}>
            <AppText variant="h2">{service}</AppText>
            {!!detail && (
              <AppText variant="small" color={colors.textSecondary}>
                {detail}
              </AppText>
            )}
          </View>
        </View>
        <View style={styles.idRow}>
          <BookingStatusPill status={booking.status} />
          <AppText variant="caption" color={colors.textSecondary} selectable>
            {booking.id}
          </AppText>
        </View>
        {!!pendingNote && (
          <View style={styles.note}>
            <CircleAlert size={18} color={colors.accentText} />
            <AppText variant="small" style={styles.flex}>
              {pendingNote}
            </AppText>
          </View>
        )}
      </Card>

      {booking.professional && booking.status !== 'cancelled' && (
        <>
          <SectionHeader title="Your professional" style={styles.section} />
          <Card style={styles.pro}>
            <Avatar name={booking.professional.name} size={52} />
            <View style={styles.flex}>
              <View style={styles.proName}>
                <AppText variant="bodyStrong">{booking.professional.name}</AppText>
                <BadgeCheck size={18} color={colors.primary} accessibilityLabel="Verified" />
              </View>
              <AppText variant="small" color={colors.textSecondary}>
                {`★ ${booking.professional.rating.toFixed(1)} · ${booking.professional.jobs} visits completed`}
              </AppText>
            </View>
            {upcoming && (
              <Button
                title="Call"
                leftIcon={Phone}
                variant="secondary"
                size="sm"
                fullWidth={false}
                onPress={callSupport}
                accessibilityHint="Calls are connected through Care Your Home"
              />
            )}
          </Card>
        </>
      )}

      <SectionHeader title="Visit details" style={styles.section} />
      <Card style={styles.details}>
        <InfoRow
          icon={CalendarDays}
          label="Date"
          value={booking.date ? formatDateLong(booking.date) : 'To be agreed on the call'}
        />
        <InfoRow icon={Clock} label="Time" value={formatSlot(booking.slotId)} />
        <InfoRow
          icon={MapPin}
          label={booking.address.label}
          value={addressLines(booking.address)}
          last={!booking.address.contactName && !answers && !booking.instructions && !booking.requestDetails}
        />
        {!!booking.address.contactName && (
          <InfoRow
            icon={UserRound}
            label="On-site contact"
            value={`${booking.address.contactName}${
              booking.address.contactPhone ? ` · ${formatPhone(booking.address.contactPhone)}` : ''
            }`}
            last={!answers && !booking.instructions && !booking.requestDetails}
          />
        )}
        {!!answers && (
          <InfoRow
            icon={ClipboardList}
            label="Details"
            value={answers}
            last={!booking.instructions && !booking.requestDetails}
          />
        )}
        {!!booking.requestDetails && (
          <InfoRow
            icon={FileText}
            label="Your request"
            value={booking.requestDetails}
            last={!booking.instructions}
          />
        )}
        {!!booking.instructions && (
          <InfoRow
            icon={MessageSquareText}
            label="Special instructions"
            value={booking.instructions}
            last
          />
        )}
      </Card>

      <SectionHeader title="Status" style={styles.section} />
      <Card>
        <Timeline booking={booking} />
      </Card>

      {booking.status === 'completed' && <RatingSection booking={booking} />}

      {upcoming && (
        <View style={styles.actions}>
          {booking.date && (
            <Button
              title="Reschedule"
              leftIcon={CalendarClock}
              variant="outline"
              onPress={() => navigation.navigate('Reschedule', { bookingId: booking.id })}
            />
          )}
          <Button
            title="Cancel booking"
            variant="danger"
            loading={cancelling}
            onPress={confirmCancel}
          />
        </View>
      )}

      <SectionHeader title="Need help?" style={styles.section} />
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
          onPress={() => whatsappSupport(`Hi, I need help with booking ${booking.id}`)}
          style={styles.flex}
        />
      </View>
    </Screen>
  );
}

function Timeline({ booking }: { booking: Booking }) {
  const reached = new Map(booking.timeline.map(t => [t.status, t.at]));
  const steps =
    booking.status === 'cancelled'
      ? [
          ...STEPS.filter(s => reached.has(s.status)),
          { status: 'cancelled' as const, label: 'Cancelled' },
        ]
      : STEPS;

  return (
    <View>
      {steps.map((step, i) => {
        const at = reached.get(step.status);
        const done = !!at;
        const isCancel = step.status === 'cancelled';
        const last = i === steps.length - 1;
        const dotColor = isCancel ? colors.error : done ? colors.primary : colors.border;
        return (
          <View
            key={step.status}
            style={styles.step}
            accessible
            accessibilityLabel={`${step.label}${done ? `, ${formatTimeAgo(at!)}` : ', pending'}`}
          >
            <View style={styles.rail}>
              <View style={[styles.dot, { backgroundColor: dotColor }]} />
              {!last && (
                <View
                  style={[
                    styles.line,
                    { backgroundColor: done && reached.has(steps[i + 1].status) ? colors.primary : colors.border },
                  ]}
                />
              )}
            </View>
            <View style={[styles.flex, !last && styles.stepBody]}>
              <AppText
                variant={done ? 'bodyStrong' : 'bodyMedium'}
                color={isCancel ? colors.error : done ? colors.text : colors.textMuted}
              >
                {step.label}
              </AppText>
              {done && (
                <AppText variant="caption" color={colors.textSecondary}>
                  {formatTimeAgo(at!)}
                </AppText>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function RatingSection({ booking }: { booking: Booking }) {
  const { rateBooking } = useAppData();
  const { showToast } = useToast();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  if (booking.rating) {
    return (
      <>
        <SectionHeader title="Your rating" style={styles.section} />
        <Card style={styles.rating}>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map(n => (
              <Star
                key={n}
                size={24}
                color={colors.accent}
                fill={n <= booking.rating!.stars ? colors.accent : 'transparent'}
              />
            ))}
          </View>
          {!!booking.rating.comment && (
            <AppText variant="body" color={colors.textSecondary}>
              “{booking.rating.comment}”
            </AppText>
          )}
        </Card>
      </>
    );
  }

  const submit = async () => {
    setSaving(true);
    try {
      await rateBooking(booking.id, stars, comment);
      showToast('Thank you for your feedback!');
    } catch (e) {
      showToast(errorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SectionHeader title="Rate your experience" style={styles.section} />
      <Card style={styles.rating}>
        <View style={styles.stars} accessibilityRole="adjustable" accessibilityLabel={`Rating: ${stars} of 5 stars`}>
          {[1, 2, 3, 4, 5].map(n => (
            <Pressable
              key={n}
              onPress={() => setStars(n)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}
              accessibilityState={{ selected: n <= stars }}
            >
              <Star
                size={36}
                color={colors.accent}
                fill={n <= stars ? colors.accent : 'transparent'}
                strokeWidth={1.8}
              />
            </Pressable>
          ))}
        </View>
        {stars > 0 && (
          <>
            <TextField
              label="Anything to share?"
              optional
              value={comment}
              onChangeText={setComment}
              multiline
              placeholder="Tell us what went well or what we can improve"
              containerStyle={styles.commentField}
            />
            <Button title="Submit rating" onPress={submit} loading={saving} size="md" />
          </>
        )}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { gap: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  idRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  section: { marginTop: spacing.xxl },
  pro: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  proName: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  details: { paddingVertical: spacing.xs },
  step: { flexDirection: 'row', gap: spacing.md },
  rail: { alignItems: 'center', width: 16 },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 5 },
  line: { width: 2, flex: 1, marginVertical: 2 },
  stepBody: { paddingBottom: spacing.lg },
  actions: { gap: spacing.md, marginTop: spacing.xxl },
  helpRow: { flexDirection: 'row', gap: spacing.md },
  rating: { gap: spacing.lg, alignItems: 'stretch' },
  stars: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
  commentField: { marginBottom: 0 },
});
