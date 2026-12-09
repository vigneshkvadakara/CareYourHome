import type { UserDb } from '../api/db';
import type {
  Address,
  AppNotification,
  Booking,
  BookingStatus,
  Membership,
} from '../types/models';
import { addDays, addMonths, toISODate } from '../utils/format';

/** Signing in with this number loads a fully populated Care+ member account. */
export const DEMO_PHONE = '9876543210';

export const DEFAULT_SETTINGS = {
  bookingUpdates: true,
  reminders: true,
  offers: false,
};

const hoursAgo = (now: Date, h: number) =>
  new Date(now.getTime() - h * 3600000).toISOString();
const daysAgo = (now: Date, d: number) => addDays(now, -d).toISOString();

function timeline(now: Date, steps: [BookingStatus, number][]) {
  return steps.map(([status, d]) => ({ status, at: daysAgo(now, d) }));
}

function welcomeNotification(now: Date): AppNotification {
  return {
    id: 'n_welcome',
    kind: 'general',
    title: 'Welcome to Care Your Home',
    body: 'We’re glad you’re here. Explore our services and book your first visit in a few taps.',
    createdAt: now.toISOString(),
    read: false,
  };
}

export function createNewUserDb(phone: string, now = new Date()): UserDb {
  return {
    version: 1,
    user: { phone, name: '', memberSince: now.toISOString() },
    addresses: [],
    bookings: [],
    membership: null,
    notifications: [welcomeNotification(now)],
    tickets: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function createDemoDb(now = new Date()): UserDb {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = (offset: number) => toISODate(addDays(today, offset));

  const home: Address = {
    id: 'addr_home',
    label: 'Home',
    line1: 'Flat 4B, Green Meadows Apartments',
    street: 'Infopark Road, Kakkanad',
    landmark: 'Opposite Infopark Phase 1',
    city: 'Kochi',
    pin: '682030',
    isDefault: true,
  };
  const parents: Address = {
    id: 'addr_parents',
    label: "Parents' Home",
    line1: 'Thekkumbhagam House',
    street: 'Temple Road, Thrippunithura',
    landmark: 'Near the east temple gate',
    city: 'Kochi',
    pin: '682301',
    contactName: 'Joseph Thomas (Father)',
    contactPhone: '9847012345',
    isDefault: false,
  };

  const start = addDays(today, -20);
  const membership: Membership = {
    id: 'mem_demo',
    planId: 'careplus',
    cycle: 'monthly',
    status: 'active',
    price: 2499,
    requestedAt: daysAgo(now, 21),
    startDate: toISODate(start),
    renewsOn: toISODate(addMonths(start, 1)),
  };

  const bookings: Booking[] = [
    {
      id: 'CYH-DEMO-1042',
      serviceId: 'cleaning',
      subServiceId: 'general',
      answers: { propertyType: 'Apartment', size: '2 BHK' },
      date: day(2),
      slotId: '10-12',
      address: home,
      instructions: 'Please clean the balcony as well.',
      status: 'assigned',
      coverage: 'plan',
      professional: {
        name: 'Priya S.',
        rating: 4.9,
        jobs: 312,
      },
      createdAt: daysAgo(now, 3),
      timeline: timeline(now, [
        ['pending', 3],
        ['confirmed', 3],
        ['assigned', 1],
      ]),
    },
    {
      id: 'CYH-DEMO-1057',
      serviceId: 'parents',
      subServiceId: 'visits',
      answers: { people: '2 people', visitLength: '2 hours' },
      date: day(4),
      slotId: '16-18',
      address: parents,
      instructions: 'Please call Dad before arriving.',
      status: 'confirmed',
      coverage: 'plan',
      createdAt: daysAgo(now, 2),
      timeline: timeline(now, [
        ['pending', 2],
        ['confirmed', 2],
      ]),
    },
    {
      id: 'CYH-DEMO-0988',
      serviceId: 'electrical',
      subServiceId: 'switch',
      answers: { items: '3–5' },
      date: day(-6),
      slotId: '14-16',
      address: home,
      status: 'completed',
      coverage: 'plan',
      professional: {
        name: 'Ramesh K.',
        rating: 4.8,
        jobs: 540,
      },
      createdAt: daysAgo(now, 9),
      timeline: timeline(now, [
        ['pending', 9],
        ['confirmed', 9],
        ['assigned', 7],
        ['in_progress', 6],
        ['completed', 6],
      ]),
    },
    {
      id: 'CYH-DEMO-0951',
      serviceId: 'inspection',
      subServiceId: 'plumbing',
      answers: { propertyType: 'Independent house', occupancy: 'Occupied' },
      date: day(-15),
      slotId: '10-12',
      address: parents,
      status: 'completed',
      coverage: 'plan',
      professional: {
        name: 'Suresh M.',
        rating: 4.9,
        jobs: 205,
      },
      createdAt: daysAgo(now, 18),
      timeline: timeline(now, [
        ['pending', 18],
        ['confirmed', 18],
        ['assigned', 16],
        ['in_progress', 15],
        ['completed', 15],
      ]),
      rating: { stars: 5, comment: 'Very thorough, explained everything clearly.' },
    },
    {
      id: 'CYH-DEMO-0963',
      serviceId: 'pumping',
      subServiceId: 'inspection',
      answers: { tankType: 'Overhead tank', pumpType: 'Motor pump' },
      date: day(-10),
      slotId: '12-14',
      address: parents,
      status: 'cancelled',
      coverage: 'plan',
      createdAt: daysAgo(now, 14),
      timeline: timeline(now, [
        ['pending', 14],
        ['confirmed', 14],
        ['cancelled', 12],
      ]),
      cancelReason: 'Plans changed',
    },
    {
      id: 'CYH-DEMO-0912',
      serviceId: 'cleaning',
      subServiceId: 'deep',
      answers: { propertyType: 'Apartment', size: '2 BHK' },
      date: day(-24),
      slotId: '08-10',
      address: home,
      status: 'completed',
      coverage: 'plan',
      professional: {
        name: 'Priya S.',
        rating: 4.9,
        jobs: 312,
      },
      createdAt: daysAgo(now, 28),
      timeline: timeline(now, [
        ['pending', 28],
        ['confirmed', 28],
        ['assigned', 26],
        ['in_progress', 24],
        ['completed', 24],
      ]),
      rating: { stars: 4 },
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'n_1',
      kind: 'booking',
      title: 'Professional assigned',
      body: 'Priya S. will take care of your Home Cleaning visit. You can call her from the booking details.',
      createdAt: hoursAgo(now, 1),
      read: false,
      bookingId: 'CYH-DEMO-1042',
    },
    {
      id: 'n_2',
      kind: 'reminder',
      title: 'Upcoming visit for your parents',
      body: 'A Parents Caring visit is scheduled for 4 – 6 PM. We’ll call your father before arriving.',
      createdAt: hoursAgo(now, 3),
      read: false,
      bookingId: 'CYH-DEMO-1057',
    },
    {
      id: 'n_3',
      kind: 'offer',
      title: 'Get 2 months free',
      body: 'Switch Care+ to yearly billing and save 17% on your membership.',
      createdAt: daysAgo(now, 2),
      read: false,
    },
    {
      id: 'n_4',
      kind: 'booking',
      title: 'How was your service?',
      body: 'Rate your Electrical Services visit with Ramesh K. Your feedback helps us improve.',
      createdAt: daysAgo(now, 6),
      read: true,
      bookingId: 'CYH-DEMO-0988',
    },
    {
      id: 'n_5',
      kind: 'booking',
      title: 'Booking cancelled',
      body: 'Your Pumping Service visit was cancelled and the visit was returned to your plan.',
      createdAt: daysAgo(now, 12),
      read: true,
      bookingId: 'CYH-DEMO-0963',
    },
    {
      id: 'n_6',
      kind: 'report',
      title: 'Inspection report ready',
      body: 'The plumbing inspection report for Parents’ Home is ready. No urgent issues were found.',
      createdAt: daysAgo(now, 15),
      read: true,
      bookingId: 'CYH-DEMO-0951',
    },
    {
      id: 'n_7',
      kind: 'membership',
      title: 'Your Care+ membership is active',
      body: 'Welcome to Care+! Your monthly visits are ready to book.',
      createdAt: daysAgo(now, 20),
      read: true,
    },
    { ...welcomeNotification(addDays(now, -120)), read: true },
  ];

  return {
    version: 1,
    user: {
      phone: DEMO_PHONE,
      name: 'Anita Thomas',
      email: 'anita@example.com',
      city: 'Kochi',
      memberSince: daysAgo(now, 120),
    },
    addresses: [home, parents],
    bookings,
    membership,
    notifications,
    tickets: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}
