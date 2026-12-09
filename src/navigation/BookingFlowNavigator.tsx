import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { BookingAddressScreen } from '../screens/booking/BookingAddressScreen';
import { BookingDetailsStepScreen } from '../screens/booking/BookingDetailsStepScreen';
import { BookingReviewScreen } from '../screens/booking/BookingReviewScreen';
import { BookingScheduleScreen } from '../screens/booking/BookingScheduleScreen';
import { useAppData } from '../store/AppDataProvider';
import { BookingDraftProvider } from '../store/BookingDraftProvider';
import { colors } from '../theme';
import type { BookingFlowParamList, RootScreenProps } from './types';

const Flow = createNativeStackNavigator<BookingFlowParamList>();

/** The four booking steps share one draft, scoped to this nested stack. */
export function BookingFlowNavigator({ route }: RootScreenProps<'BookingFlow'>) {
  const { defaultAddress } = useAppData();
  // Captured once so later address changes don't reset the draft.
  const [initialAddressId] = useState(defaultAddress?.id);
  return (
    <BookingDraftProvider
      serviceId={route.params.serviceId}
      subServiceId={route.params.subServiceId}
      addressId={initialAddressId}
    >
      <Flow.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Flow.Screen name="BookingDetailsStep" component={BookingDetailsStepScreen} />
        <Flow.Screen name="BookingSchedule" component={BookingScheduleScreen} />
        <Flow.Screen name="BookingAddress" component={BookingAddressScreen} />
        <Flow.Screen name="BookingReview" component={BookingReviewScreen} />
      </Flow.Navigator>
    </BookingDraftProvider>
  );
}
