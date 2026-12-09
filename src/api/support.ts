import type { Booking, SupportTicket } from '../types/models';
import { generateBookingId, uid } from '../utils/id';
import { pushNotification } from './account';
import { ApiError, mockRequest } from './client';
import { mutateDb } from './db';

export function createTicket(
  subject: string,
  message: string,
): Promise<SupportTicket> {
  return mockRequest(() =>
    mutateDb(db => {
      const ticket: SupportTicket = {
        id: uid('t'),
        subject: subject.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      };
      db.tickets.unshift(ticket);
      return ticket;
    }),
  );
}

export interface OtherRequestInput {
  details: string;
  preferredDate?: string;
  addressId: string;
  contactPreference: 'call' | 'whatsapp';
}

/** "Other Services" requests are tracked like bookings, pending a call-back and quote. */
export function submitOtherRequest(input: OtherRequestInput): Promise<Booking> {
  return mockRequest(() =>
    mutateDb(db => {
      const address = db.addresses.find(a => a.id === input.addressId);
      if (!address) {
        throw new ApiError('Please choose a service address.');
      }
      if (input.details.trim().length < 10) {
        throw new ApiError('Please describe what you need in a little more detail.');
      }
      const now = new Date().toISOString();
      const booking: Booking = {
        id: generateBookingId(),
        serviceId: 'other',
        answers: {},
        date: input.preferredDate,
        address: { ...address },
        requestDetails: input.details.trim(),
        contactPreference: input.contactPreference,
        status: 'pending',
        coverage: 'extra',
        createdAt: now,
        timeline: [{ status: 'pending', at: now }],
      };
      db.bookings.unshift(booking);
      pushNotification(db, {
        kind: 'booking',
        bookingId: booking.id,
        title: 'Request received',
        body: `Thanks for telling us what you need. We’ll ${
          input.contactPreference === 'call' ? 'call' : 'WhatsApp'
        } you shortly with the next steps.`,
      });
      return booking;
    }),
  );
}
