import { getService } from '../data/services';
import type {
  BillingCycle,
  Booking,
  BookingCoverage,
  Membership,
  PlanId,
  ServiceId,
} from '../types/models';
import { getCoverage } from '../utils/coverage';
import { formatRelativeDay, parseISODate } from '../utils/format';
import { generateBookingId } from '../utils/id';
import { formatSlot } from '../utils/slots';
import { pushNotification } from './account';
import { ApiError, mockRequest } from './client';
import { mutateDb, type UserDb } from './db';
import { createPendingMembership } from './membership';

export interface CreateBookingInput {
  serviceId: ServiceId;
  subServiceId?: string;
  answers: Record<string, string>;
  date: string;
  slotId: string;
  addressId: string;
  instructions?: string;
  coverage: BookingCoverage;
  /** For customers without a membership: the plan chosen on the review step. */
  planSelection?: { planId: PlanId; cycle: BillingCycle };
}

export interface CreateBookingResult {
  booking: Booking;
  membership: Membership | null;
}

function findBooking(db: UserDb, id: string): Booking {
  const booking = db.bookings.find(b => b.id === id);
  if (!booking) {
    throw new ApiError('We couldn’t find that booking.', 'not_found');
  }
  return booking;
}

function uniqueBookingId(db: UserDb): string {
  let id = generateBookingId();
  while (db.bookings.some(b => b.id === id)) {
    id = generateBookingId();
  }
  return id;
}

export function createBooking(
  input: CreateBookingInput,
): Promise<CreateBookingResult> {
  return mockRequest(() =>
    mutateDb(db => {
      const address = db.addresses.find(a => a.id === input.addressId);
      if (!address) {
        throw new ApiError('Please choose a service address.');
      }
      if (input.planSelection && !db.membership) {
        createPendingMembership(
          db,
          input.planSelection.planId,
          input.planSelection.cycle,
        );
      }
      if (input.coverage === 'plan') {
        const coverage = getCoverage(
          input.serviceId,
          db.membership,
          db.bookings,
          parseISODate(input.date),
        );
        if (coverage.kind !== 'covered') {
          throw new ApiError(
            'This visit isn’t included in your plan any more. Please review and try again.',
          );
        }
      }

      const now = new Date().toISOString();
      const confirmed =
        input.coverage === 'plan' && db.membership?.status === 'active';
      const booking: Booking = {
        id: uniqueBookingId(db),
        serviceId: input.serviceId,
        subServiceId: input.subServiceId,
        answers: input.answers,
        date: input.date,
        slotId: input.slotId,
        address: { ...address },
        instructions: input.instructions?.trim() || undefined,
        status: confirmed ? 'confirmed' : 'pending',
        coverage: input.coverage,
        createdAt: now,
        timeline: confirmed
          ? [
              { status: 'pending', at: now },
              { status: 'confirmed', at: now },
            ]
          : [{ status: 'pending', at: now }],
      };
      db.bookings.unshift(booking);

      const service = getService(input.serviceId).name;
      const when = `${formatRelativeDay(input.date)}, ${formatSlot(input.slotId)}`;
      pushNotification(db, {
        kind: 'booking',
        bookingId: booking.id,
        ...(confirmed
          ? {
              title: 'Booking confirmed',
              body: `Your ${service} visit is confirmed for ${when}.`,
            }
          : {
              title: 'Booking request received',
              body: `We’ve received your ${service} request for ${when}. Our team will confirm it shortly.`,
            }),
      });

      return { booking, membership: db.membership };
    }),
  );
}

export function cancelBooking(id: string, reason?: string): Promise<Booking> {
  return mockRequest(() =>
    mutateDb(db => {
      const booking = findBooking(db, id);
      if (booking.status === 'completed' || booking.status === 'cancelled') {
        throw new ApiError('This booking can no longer be cancelled.');
      }
      booking.status = 'cancelled';
      booking.cancelReason = reason;
      booking.timeline.push({
        status: 'cancelled',
        at: new Date().toISOString(),
      });
      pushNotification(db, {
        kind: 'booking',
        bookingId: id,
        title: 'Booking cancelled',
        body:
          booking.coverage === 'plan'
            ? `Your ${getService(booking.serviceId).name} visit was cancelled and returned to your plan.`
            : `Your ${getService(booking.serviceId).name} request was cancelled.`,
      });
      return { ...booking };
    }),
  );
}

export function rescheduleBooking(
  id: string,
  date: string,
  slotId: string,
): Promise<Booking> {
  return mockRequest(() =>
    mutateDb(db => {
      const booking = findBooking(db, id);
      if (booking.status === 'completed' || booking.status === 'cancelled') {
        throw new ApiError('This booking can no longer be rescheduled.');
      }
      booking.date = date;
      booking.slotId = slotId;
      pushNotification(db, {
        kind: 'booking',
        bookingId: id,
        title: 'Booking rescheduled',
        body: `Your ${getService(booking.serviceId).name} visit is now on ${formatRelativeDay(
          date,
        )}, ${formatSlot(slotId)}.`,
      });
      return { ...booking };
    }),
  );
}

export function rateBooking(
  id: string,
  stars: number,
  comment?: string,
): Promise<Booking> {
  return mockRequest(() =>
    mutateDb(db => {
      const booking = findBooking(db, id);
      booking.rating = { stars, comment: comment?.trim() || undefined };
      return { ...booking };
    }),
  );
}
