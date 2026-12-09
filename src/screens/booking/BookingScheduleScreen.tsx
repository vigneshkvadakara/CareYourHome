import { Info } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, SectionHeader } from '../../components';
import { DateStrip } from '../../components/booking/DateStrip';
import { SlotPicker } from '../../components/booking/SlotPicker';
import type { BookingStepProps } from '../../navigation/types';
import { isScheduleComplete } from '../../store/bookingDraft';
import { useBookingDraft } from '../../store/BookingDraftProvider';
import { colors, radii, spacing } from '../../theme';
import { BookingStepLayout } from './BookingStepLayout';

export function BookingScheduleScreen({
  navigation,
}: BookingStepProps<'BookingSchedule'>) {
  const { draft, dispatch } = useBookingDraft();

  return (
    <BookingStepLayout
      step={1}
      ctaDisabled={!isScheduleComplete(draft)}
      onCta={() => navigation.navigate('BookingAddress')}
    >
      <SectionHeader title="Pick a date" />
      <DateStrip
        value={draft.date}
        onChange={date => dispatch({ type: 'selectDate', date })}
      />
      <SectionHeader title="Pick a time" style={styles.section} />
      <SlotPicker
        date={draft.date}
        value={draft.slotId}
        onChange={slotId => dispatch({ type: 'selectSlot', slotId })}
      />
      <View style={styles.note}>
        <Info size={18} color={colors.info} />
        <AppText variant="small" color={colors.text} style={styles.flex}>
          Your professional will arrive within the chosen window and call you before reaching.
        </AppText>
      </View>
    </BookingStepLayout>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { marginTop: spacing.xxl },
  note: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.infoSoft,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginTop: spacing.xxl,
  },
});
