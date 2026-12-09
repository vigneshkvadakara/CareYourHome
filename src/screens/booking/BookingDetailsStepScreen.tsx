import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Chip,
  ChipGroup,
  RadioCard,
  SectionHeader,
} from '../../components';
import { getService, questionsFor } from '../../data/services';
import type { BookingStepProps } from '../../navigation/types';
import { isDetailsComplete } from '../../store/bookingDraft';
import { useBookingDraft } from '../../store/BookingDraftProvider';
import { colors, spacing } from '../../theme';
import { BookingStepLayout } from './BookingStepLayout';

export function BookingDetailsStepScreen({
  navigation,
}: BookingStepProps<'BookingDetailsStep'>) {
  const { draft, dispatch } = useBookingDraft();
  const service = getService(draft.serviceId);
  const questions = questionsFor(service, draft.subServiceId);

  return (
    <BookingStepLayout
      step={0}
      ctaDisabled={!isDetailsComplete(draft)}
      onCta={() => navigation.navigate('BookingSchedule')}
    >
      <SectionHeader title="What do you need?" />
      <View style={styles.options} accessibilityRole="radiogroup">
        {service.subServices.map(sub => (
          <RadioCard
            key={sub.id}
            title={sub.name}
            description={sub.description}
            meta={sub.duration}
            selected={draft.subServiceId === sub.id}
            onPress={() =>
              dispatch({ type: 'selectSubService', subServiceId: sub.id })
            }
          />
        ))}
      </View>

      {draft.subServiceId &&
        questions.map(q => (
          <View key={q.id} style={styles.question}>
            <AppText variant="h3" accessibilityRole="header">
              {q.label}
            </AppText>
            <ChipGroup>
              {q.options.map(option => (
                <Chip
                  key={option}
                  label={option}
                  selected={draft.answers[q.id] === option}
                  onPress={() =>
                    dispatch({ type: 'answer', questionId: q.id, option })
                  }
                />
              ))}
            </ChipGroup>
          </View>
        ))}

      {!draft.subServiceId && (
        <AppText variant="small" color={colors.textSecondary} style={styles.hint}>
          Choose an option above to continue.
        </AppText>
      )}
    </BookingStepLayout>
  );
}

const styles = StyleSheet.create({
  options: { gap: spacing.md },
  question: { marginTop: spacing.xxl, gap: spacing.md },
  hint: { marginTop: spacing.lg },
});
