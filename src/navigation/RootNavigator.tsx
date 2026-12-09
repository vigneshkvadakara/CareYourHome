import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { OtpScreen } from '../screens/auth/OtpScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { ProfileSetupScreen } from '../screens/auth/ProfileSetupScreen';
import { BookingConfirmationScreen } from '../screens/booking/BookingConfirmationScreen';
import { BookingDetailsScreen } from '../screens/bookings/BookingDetailsScreen';
import { RescheduleScreen } from '../screens/bookings/RescheduleScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { MembershipScreen } from '../screens/plans/MembershipScreen';
import { PlanConfirmationScreen } from '../screens/plans/PlanConfirmationScreen';
import { PlansScreen } from '../screens/plans/PlansScreen';
import { PlanSummaryScreen } from '../screens/plans/PlanSummaryScreen';
import { AboutScreen } from '../screens/profile/AboutScreen';
import { AddEditAddressScreen } from '../screens/profile/AddEditAddressScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { SavedAddressesScreen } from '../screens/profile/SavedAddressesScreen';
import { SettingsScreen } from '../screens/profile/SettingsScreen';
import { OtherServiceRequestScreen } from '../screens/services/OtherServiceRequestScreen';
import { SearchScreen } from '../screens/services/SearchScreen';
import { ServiceDetailsScreen } from '../screens/services/ServiceDetailsScreen';
import { SupportScreen } from '../screens/support/SupportScreen';
import { useAuth } from '../store/AuthProvider';
import { colors } from '../theme';
import { BookingFlowNavigator } from './BookingFlowNavigator';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();


export function RootNavigator() {
  const { status, hasOnboarded, needsProfile } = useAuth();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {status !== 'signedIn' ? (
        <Stack.Group>
          {!hasOnboarded && <Stack.Screen name="Onboarding" component={OnboardingScreen} />}
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Otp" component={OtpScreen} />
        </Stack.Group>
      ) : needsProfile ? (
        <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      ) : (
        <Stack.Group>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="Search" component={SearchScreen} options={{ animation: 'fade' }} />
          <Stack.Screen name="ServiceDetails" component={ServiceDetailsScreen} />
          <Stack.Screen name="BookingFlow" component={BookingFlowNavigator} />
          <Stack.Screen
            name="BookingConfirmation"
            component={BookingConfirmationScreen}
            options={{ gestureEnabled: false, animation: 'fade' }}
          />
          <Stack.Screen name="OtherServiceRequest" component={OtherServiceRequestScreen} />
          <Stack.Screen name="Plans" component={PlansScreen} />
          <Stack.Screen name="PlanSummary" component={PlanSummaryScreen} />
          <Stack.Screen
            name="PlanConfirmation"
            component={PlanConfirmationScreen}
            options={{ gestureEnabled: false, animation: 'fade' }}
          />
          <Stack.Screen name="Membership" component={MembershipScreen} />
          <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} />
          <Stack.Screen name="Reschedule" component={RescheduleScreen} />
          <Stack.Screen name="AddEditAddress" component={AddEditAddressScreen} />
          <Stack.Screen name="SavedAddresses" component={SavedAddressesScreen} />
          <Stack.Screen name="Support" component={SupportScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="About" component={AboutScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
