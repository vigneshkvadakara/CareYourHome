import { Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../theme';
import {
  PERIOD_LABELS,
  slotAvailability,
  TIME_SLOTS,
  type SlotPeriod,
} from '../../utils/slots';
import { AppText } from '../AppText';
import { Chip, ChipGroup } from '../Chip';

const PERIOD_ICONS: Record<SlotPeriod, LucideIcon> = {
  morning: Sunrise,
  afternoon: Sun,
  evening: Sunset,
};

export function SlotPicker({
  date,
  value,
  onChange,
}: {
  date?: string;
  value?: string;
  onChange: (slotId: string) => void;
}) {
  if (!date) {
    return (
      <AppText variant="small" color={colors.textSecondary}>
        Choose a date to see available times.
      </AppText>
    );
  }
  const periods = Object.keys(PERIOD_LABELS) as SlotPeriod[];
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel="Choose a time">
      {periods.map(period => {
        const Icon = PERIOD_ICONS[period];
        return (
          <View key={period} style={styles.period}>
            <View style={styles.periodHeader}>
              <Icon size={18} color={colors.textSecondary} />
              <AppText variant="smallStrong" color={colors.textSecondary}>
                {PERIOD_LABELS[period]}
              </AppText>
            </View>
            <ChipGroup>
              {TIME_SLOTS.filter(s => s.period === period).map(slot => {
                const availability = slotAvailability(date, slot);
                const available = availability === 'available';
                return (
                  <Chip
                    key={slot.id}
                    label={available ? slot.label : `${slot.label} · ${availability === 'full' ? 'Full' : 'Past'}`}
                    selected={value === slot.id}
                    disabled={!available}
                    onPress={() => onChange(slot.id)}
                  />
                );
              })}
            </ChipGroup>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xl },
  period: { gap: spacing.md },
  periodHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
