import { CalendarDays, Clock, MapPin, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { getService, getSubService } from '../data/services';
import { colors, spacing } from '../theme';
import type { Booking } from '../types/models';
import { formatRelativeDay } from '../utils/format';
import { formatSlot } from '../utils/slots';
import { AppText } from './AppText';
import { Card } from './Card';
import { ServiceIcon } from './ServiceIcon';
import { BookingStatusPill, BOOKING_STATUS } from './StatusPill';

export function bookingTitle(booking: Booking): { service: string; detail: string } {
  const service = getService(booking.serviceId);
  const sub = getSubService(booking.serviceId, booking.subServiceId);
  return {
    service: service.name,
    detail: sub?.name ?? (booking.serviceId === 'other' ? 'Custom request' : ''),
  };
}

function MetaRow({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <View style={styles.metaRow}>
      <Icon size={16} color={colors.textSecondary} />
      <AppText variant="small" color={colors.textSecondary} numberOfLines={1} style={styles.flex}>
        {text}
      </AppText>
    </View>
  );
}

export function BookingCard({
  booking,
  onPress,
}: {
  booking: Booking;
  onPress: () => void;
}) {
  const { service, detail } = bookingTitle(booking);
  const day = booking.date ? formatRelativeDay(booking.date) : 'Date to be confirmed';
  const time = booking.slotId ? formatSlot(booking.slotId) : 'We’ll call to schedule';
  const place = `${booking.address.label} · ${booking.address.city}`;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${service}, ${detail}. ${BOOKING_STATUS[booking.status].label}. ${day}, ${time}. ${place}`}
      accessibilityHint="Opens booking details"
    >
      <View style={styles.top}>
        <ServiceIcon serviceId={booking.serviceId} size={44} />
        <View style={styles.flex}>
          <AppText variant="h3" numberOfLines={1}>
            {service}
          </AppText>
          {!!detail && (
            <AppText variant="small" color={colors.textSecondary} numberOfLines={1}>
              {detail}
            </AppText>
          )}
        </View>
      </View>
      <View style={styles.pill}>
        <BookingStatusPill status={booking.status} />
      </View>
      <View style={styles.divider} />
      <View style={styles.meta}>
        <MetaRow icon={CalendarDays} text={day} />
        <MetaRow icon={Clock} text={time} />
        <MetaRow icon={MapPin} text={place} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pill: { marginTop: spacing.md },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  meta: { gap: spacing.sm },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
