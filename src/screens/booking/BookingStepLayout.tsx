import React from 'react';
import { BottomBar, Button, Header, Screen, StepIndicator } from '../../components';
import { getService } from '../../data/services';
import { useBookingDraft } from '../../store/BookingDraftProvider';

export const BOOKING_STEPS = ['Service', 'Date & time', 'Address', 'Review'];

/** Shared chrome for booking steps: header, progress and a sticky primary action. */
export function BookingStepLayout({
  step,
  children,
  ctaTitle = 'Continue',
  ctaDisabled,
  ctaLoading,
  onCta,
  footerExtra,
}: {
  step: number;
  children: React.ReactNode;
  ctaTitle?: string;
  ctaDisabled?: boolean;
  ctaLoading?: boolean;
  onCta: () => void;
  footerExtra?: React.ReactNode;
}) {
  const { draft } = useBookingDraft();
  const service = getService(draft.serviceId);
  return (
    <Screen
      keyboard
      header={<Header title={service.name} subtitle="Book a visit" />}
      footer={
        <BottomBar>
          {footerExtra}
          <Button
            title={ctaTitle}
            onPress={onCta}
            disabled={ctaDisabled}
            loading={ctaLoading}
            testID={`booking-step-${step}-cta`}
          />
        </BottomBar>
      }
    >
      <StepIndicator steps={BOOKING_STEPS} current={step} />
      {children}
    </Screen>
  );
}
