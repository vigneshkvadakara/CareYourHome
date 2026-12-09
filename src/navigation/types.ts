import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BillingCycle, PlanId, ServiceId } from '../types/models';

export type MainTabParamList = {
  HomeTab: undefined;
  ServicesTab: undefined;
  BookingsTab: { segment?: 'upcoming' | 'completed' | 'cancelled' } | undefined;
  NotificationsTab: undefined;
  ProfileTab: undefined;
};

export type BookingFlowParamList = {
  BookingDetailsStep: undefined;
  BookingSchedule: undefined;
  BookingAddress: undefined;
  BookingReview: undefined;
};

export type RootStackParamList = {
  // Signed out
  Onboarding: undefined;
  Login: undefined;
  Otp: { phone: string };
  ProfileSetup: undefined;
  // Signed in
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Search: undefined;
  ServiceDetails: { serviceId: ServiceId };
  BookingFlow: { serviceId: ServiceId; subServiceId?: string };
  BookingConfirmation: { bookingId: string; kind?: 'booking' | 'request' };
  OtherServiceRequest: undefined;
  Plans: undefined;
  PlanSummary: { planId: PlanId; cycle: BillingCycle };
  PlanConfirmation: { planId: PlanId; cycle: BillingCycle; isChange: boolean };
  Membership: undefined;
  BookingDetails: { bookingId: string };
  Reschedule: { bookingId: string };
  AddEditAddress: { addressId?: string } | undefined;
  SavedAddresses: undefined;
  Support: undefined;
  Settings: undefined;
  About: undefined;
  EditProfile: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type BookingStepProps<T extends keyof BookingFlowParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<BookingFlowParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
