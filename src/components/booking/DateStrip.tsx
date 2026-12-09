import React, { useMemo } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { colors, gutter, radii, spacing } from '../../theme';
import {
  addDays,
  monthShort,
  startOfDay,
  toISODate,
  weekdayShort,
} from '../../utils/format';
import { BOOKING_WINDOW_DAYS, slotAvailability, TIME_SLOTS } from '../../utils/slots';
import { AppText } from '../AppText';
import { PressableScale } from '../PressableScale';

export function DateStrip({
  value,
  onChange,
  days = BOOKING_WINDOW_DAYS,
}: {
  value?: string;
  onChange: (date: string) => void;
  days?: number;
}) {
  const dates = useMemo(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: days }, (_, i) => {
      const date = addDays(today, i);
      const iso = toISODate(date);
      const hasSlots = TIME_SLOTS.some(
        slot => slotAvailability(iso, slot) === 'available',
      );
      return { date, iso, hasSlots, isToday: i === 0, isTomorrow: i === 1 };
    });
  }, [days]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
      contentContainerStyle={styles.row}
      accessibilityRole="radiogroup"
      accessibilityLabel="Choose a date"
    >
      {dates.map(d => {
        const selected = d.iso === value;
        const fg = selected ? colors.white : d.hasSlots ? colors.text : colors.textMuted;
        const sub = selected ? colors.white : colors.textSecondary;
        const top = d.isToday ? 'Today' : d.isTomorrow ? 'Tmrw' : weekdayShort(d.date);
        return (
          <PressableScale
            key={d.iso}
            onPress={() => onChange(d.iso)}
            disabled={!d.hasSlots}
            scaleTo={0.94}
            accessibilityRole="radio"
            accessibilityState={{ selected, checked: selected, disabled: !d.hasSlots }}
            accessibilityLabel={`${d.isToday ? 'Today, ' : d.isTomorrow ? 'Tomorrow, ' : ''}${weekdayShort(
              d.date,
            )} ${d.date.getDate()} ${monthShort(d.date)}${d.hasSlots ? '' : ', fully booked'}`}
            style={[
              styles.day,
              selected && styles.selected,
              !d.hasSlots && styles.disabled,
            ]}
          >
            <AppText variant="caption" color={sub} maxFontSizeMultiplier={1.2}>
              {top}
            </AppText>
            <AppText variant="h2" color={fg} maxFontSizeMultiplier={1.2}>
              {d.date.getDate()}
            </AppText>
            <AppText variant="caption" color={sub} maxFontSizeMultiplier={1.2}>
              {monthShort(d.date)}
            </AppText>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Scroll edge to edge while the first day still lines up with the page gutter.
  bleed: { marginHorizontal: -gutter },
  row: { gap: spacing.sm, paddingVertical: spacing.xs, paddingHorizontal: gutter },
  day: {
    width: 64,
    minHeight: 84,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  selected: {
    backgroundColor: colors.primaryStrong,
    borderColor: colors.primaryStrong,
  },
  disabled: { backgroundColor: colors.surfaceMuted, opacity: 0.6 },
});
