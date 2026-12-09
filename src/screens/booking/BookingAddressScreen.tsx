import React, { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import {
  AppText,
  Chip,
  ChipGroup,
  SectionHeader,
  TextField,
} from '../../components';
import { AddressPicker } from '../../components/booking/AddressPicker';
import type { BookingStepProps } from '../../navigation/types';
import { useAppData } from '../../store/AppDataProvider';
import { INSTRUCTION_TAGS } from '../../store/bookingDraft';
import { useBookingDraft } from '../../store/BookingDraftProvider';
import { colors, spacing } from '../../theme';
import { BookingStepLayout } from './BookingStepLayout';

export function BookingAddressScreen({
  navigation,
}: BookingStepProps<'BookingAddress'>) {
  const { draft, dispatch } = useBookingDraft();
  const { addresses } = useAppData();
  const selectedExists = addresses.some(a => a.id === draft.addressId);

  const onSelect = useCallback(
    (addressId: string) => dispatch({ type: 'selectAddress', addressId }),
    [dispatch],
  );

  return (
    <BookingStepLayout
      step={2}
      ctaDisabled={!selectedExists}
      onCta={() => navigation.navigate('BookingReview')}
    >
      <SectionHeader title="Where should we come?" />
      <AddressPicker
        addresses={addresses}
        selectedId={selectedExists ? draft.addressId : undefined}
        onSelect={onSelect}
        onAdd={() => navigation.navigate('AddEditAddress')}
      />

      <SectionHeader title="Anything we should know?" style={styles.section} />
      <AppText variant="small" color={colors.textSecondary} style={styles.hint}>
        Optional — helps your professional prepare.
      </AppText>
      <ChipGroup>
        {INSTRUCTION_TAGS.map(tag => (
          <Chip
            key={tag}
            label={tag}
            showCheck
            selected={draft.instructionTags.includes(tag)}
            onPress={() => dispatch({ type: 'toggleInstructionTag', tag })}
          />
        ))}
      </ChipGroup>
      <TextField
        label="Special instructions"
        optional
        value={draft.instructions}
        onChangeText={text => dispatch({ type: 'setInstructions', text })}
        placeholder="e.g. Gate code is 1234. Please use the side entrance."
        multiline
        maxLength={300}
        containerStyle={styles.field}
      />
    </BookingStepLayout>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.xxl },
  hint: { marginTop: -spacing.sm, marginBottom: spacing.md },
  field: { marginTop: spacing.lg },
});
