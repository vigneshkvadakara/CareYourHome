export type ServiceId =
  | 'cleaning'
  | 'inspection'
  | 'parents'
  | 'electrical'
  | 'pumping'
  | 'travel'
  | 'other';

export type PlanId = 'basic' | 'careplus' | 'premium';
export type BillingCycle = 'monthly' | 'yearly';

export interface User {
  phone: string;
  name: string;
  email?: string;
  city?: string;
  memberSince: string; // ISO datetime
}

export type AddressLabel = 'Home' | 'Office' | "Parents' Home" | 'Other';

export interface Address {
  id: string;
  label: AddressLabel;
  line1: string; // house / flat / building
  street: string; // street / area / locality
  landmark?: string;
  city: string;
  pin: string;
  contactName?: string;
  contactPhone?: string;
  isDefault: boolean;
  coords?: { latitude: number; longitude: number };
}

export type AddressInput = Omit<Address, 'id' | 'isDefault'> & {
  id?: string;
  isDefault?: boolean;
};

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

/**
 * - `plan`: counts against the membership allowance.
 * - `extra`: outside the plan; the team confirms charges by phone.
 */
export type BookingCoverage = 'plan' | 'extra';

/** Calls to professionals go through the Care Your Home line, so no number is stored. */
export interface Professional {
  name: string;
  rating: number;
  jobs: number;
}

export interface Booking {
  id: string;
  serviceId: ServiceId;
  subServiceId?: string;
  answers: Record<string, string>;
  /** YYYY-MM-DD; absent for open requests (Other Services) awaiting a call-back. */
  date?: string;
  slotId?: string;
  address: Address;
  instructions?: string;
  /** Free-text description for Other Services requests. */
  requestDetails?: string;
  contactPreference?: 'call' | 'whatsapp';
  status: BookingStatus;
  coverage: BookingCoverage;
  professional?: Professional;
  createdAt: string;
  timeline: { status: BookingStatus; at: string }[];
  rating?: { stars: number; comment?: string };
  cancelReason?: string;
}

export type MembershipStatus = 'pending' | 'active';

export interface Membership {
  id: string;
  planId: PlanId;
  cycle: BillingCycle;
  status: MembershipStatus;
  price: number;
  requestedAt: string;
  /** YYYY-MM-DD. Allowances reset monthly from this day. */
  startDate: string;
  renewsOn: string;
  /** Upgrade/downgrade requested while a plan is active. */
  pendingChange?: { planId: PlanId; cycle: BillingCycle; requestedAt: string };
}

export type NotificationKind =
  | 'booking'
  | 'reminder'
  | 'membership'
  | 'offer'
  | 'report'
  | 'general';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  bookingId?: string;
}

export interface NotificationSettings {
  bookingUpdates: boolean;
  reminders: boolean;
  offers: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  createdAt: string;
}
