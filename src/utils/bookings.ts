import type { Booking } from '../types/models';

const ACTIVE = new Set(['pending', 'confirmed', 'assigned', 'in_progress']);

export function isUpcoming(b: Booking): boolean {
  return ACTIVE.has(b.status);
}

/** Soonest first; requests without a date go last. */
export function upcomingBookings(bookings: Booking[]): Booking[] {
  return bookings
    .filter(isUpcoming)
    .sort((a, b) => {
      if (!a.date) {
        return 1;
      }
      if (!b.date) {
        return -1;
      }
      return a.date.localeCompare(b.date) || (a.slotId ?? '').localeCompare(b.slotId ?? '');
    });
}

/** Most recent first. */
export function completedBookings(bookings: Booking[]): Booking[] {
  return bookings
    .filter(b => b.status === 'completed')
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

export function cancelledBookings(bookings: Booking[]): Booking[] {
  return bookings
    .filter(b => b.status === 'cancelled')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
