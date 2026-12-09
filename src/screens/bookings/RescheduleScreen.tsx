import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '../../api/client';
import {
  AppText,
  BottomBar,
  Button,
  Header,
  Screen,
  SectionHeader,
} from '../../components';
import { DateStrip } from '../../components/booking/DateStrip';
import { SlotPicker } from '../../components/booking/SlotPicker';
import { getService } from '../../data/services';
import type { RootScreenProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { useToast } from '../../store/ToastProvider';
import { colors, radii, spacing } from '../../theme';
import { formatDateLong } from '../../utils/format';
import { formatSlot } from '../../utils/slots';

export function RescheduleScreen({ route, navigation }: RootScreenProps<'Reschedule'>) {
  const { bookings, rescheduleBooking } = useAppData();
  const { showToast } = useToast();
  const booking = bookings.find(b => b.id === route.params.bookingId);
  const [date, setDate] = useState<string>();
  const [slotId, setSlotId] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  if (!booking) {
    return <Screen header={<Header title="Reschedule visit" />}>{null}</Screen>;
  }

  const unchanged = date === booking.date && slotId === booking.slotId;

  const save = async () => {
    if (!date || !slotId) {
      return;
    }
    setSaving(true);
    setError(undefined);
    try {
      await rescheduleBooking(booking.id, date, slotId);
      showToast('Your visit has been rescheduled');
      navigation.goBack();
    } catch (e) {
      setError(errorMessage(e));
      setSaving(false);
    }
  };

  return (
    <Screen
      header={<Header title="Reschedule visit" subtitle={getService(booking.serviceId).name} />}
      footer={
        <BottomBar>
          {!!error && (
            <AppText variant="small" color={colors.error} align="center">
              {error}
            </AppText>
          )}
          <Button
            title="Confirm new time"
            onPress={save}
            loading={saving}
            disabled={!date || !slotId || unchanged}
          />
        </BottomBar>
      }
    >
      <View style={styles.current}>
        <AppText variant="caption" color={colors.textSecondary}>
          Currently scheduled
        </AppText>
        <AppText variant="bodyStrong">
          {booking.date
            ? `${formatDateLong(booking.date)} · ${formatSlot(booking.slotId)}`
            : 'Not scheduled yet'}
        </AppText>
      </View>
      <SectionHeader title="Pick a new date" />
      <DateStrip
        value={date}
        onChange={d => {
          setDate(d);
          setSlotId(undefined);
        }}
      />
      <SectionHeader title="Pick a new time" style={styles.section} />
      <SlotPicker date={date} value={slotId} onChange={setSlotId} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  current: {
    backgroundColor: colors.primary50,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: 2,
    marginBottom: spacing.xxl,
  },
  section: { marginTop: spacing.xxl },
});
