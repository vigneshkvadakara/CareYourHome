import { parseISODate, dayDiff } from './format';

export type SlotPeriod = 'morning' | 'afternoon' | 'evening';

export interface TimeSlot {
  id: string;
  label: string;
  period: SlotPeriod;
  startHour: number;
}

export const TIME_SLOTS: TimeSlot[] = [
  { id: '08-10', label: '8 – 10 AM', period: 'morning', startHour: 8 },
  { id: '10-12', label: '10 AM – 12 PM', period: 'morning', startHour: 10 },
  { id: '12-14', label: '12 – 2 PM', period: 'afternoon', startHour: 12 },
  { id: '14-16', label: '2 – 4 PM', period: 'afternoon', startHour: 14 },
  { id: '16-18', label: '4 – 6 PM', period: 'evening', startHour: 16 },
  { id: '18-20', label: '6 – 8 PM', period: 'evening', startHour: 18 },
];

export const PERIOD_LABELS: Record<SlotPeriod, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
};

/** Days customers can book ahead. */
export const BOOKING_WINDOW_DAYS = 14;

/** Hours of notice needed before a slot starts. */
const MIN_NOTICE_HOURS = 2;

export function getSlot(id?: string): TimeSlot | undefined {
  return TIME_SLOTS.find(s => s.id === id);
}

/** Small deterministic hash so mock availability is stable across renders. */
function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h * 31 + value.charCodeAt(i)) % 1000000007;
  }
  return Math.abs(h);
}

export type SlotAvailability = 'available' | 'past' | 'full';

export function slotAvailability(
  date: string,
  slot: TimeSlot,
  now = new Date(),
): SlotAvailability {
  const diff = dayDiff(now, parseISODate(date));
  if (diff < 0) {
    return 'past';
  }
  if (diff === 0 && slot.startHour < now.getHours() + MIN_NOTICE_HOURS) {
    return 'past';
  }
  // Mock: roughly one in six slots is fully booked.
  return hash(`${date}:${slot.id}`) % 6 === 0 ? 'full' : 'available';
}

export function formatSlot(slotId?: string): string {
  return getSlot(slotId)?.label ?? 'Time to be confirmed';
}
