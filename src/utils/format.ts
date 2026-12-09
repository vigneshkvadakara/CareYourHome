const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** ₹ with Indian digit grouping (1,24,990). Implemented by hand so it never depends on Intl data. */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const negative = rounded < 0;
  const digits = String(Math.abs(rounded));
  let grouped = digits;
  if (digits.length > 3) {
    const last3 = digits.slice(-3);
    const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    grouped = `${rest},${last3}`;
  }
  return `${negative ? '-' : ''}₹${grouped}`;
}

/** Local calendar date → YYYY-MM-DD. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** YYYY-MM-DD → local midnight. */
export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Adds months, clamping to the end of shorter months (31 Jan + 1 → 28/29 Feb). */
export function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

export function dayDiff(from: Date, to: Date): number {
  return Math.round(
    (startOfDay(to).getTime() - startOfDay(from).getTime()) / 86400000,
  );
}

export function weekdayShort(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

export function monthShort(date: Date): string {
  return MONTHS[date.getMonth()];
}

/** "Thu, 9 Oct 2026" */
export function formatDateLong(value: string | Date): string {
  const date = typeof value === 'string' ? parseISODate(value) : value;
  return `${weekdayShort(date)}, ${date.getDate()} ${monthShort(
    date,
  )} ${date.getFullYear()}`;
}

/** "9 Oct 2026" */
export function formatDateMedium(value: string | Date): string {
  const date = typeof value === 'string' ? parseISODate(value) : value;
  return `${date.getDate()} ${monthShort(date)} ${date.getFullYear()}`;
}

/** "Today", "Tomorrow" or "Thu, 9 Oct". */
export function formatRelativeDay(value: string, now = new Date()): string {
  const date = parseISODate(value);
  const diff = dayDiff(now, date);
  if (diff === 0) {
    return 'Today';
  }
  if (diff === 1) {
    return 'Tomorrow';
  }
  if (diff === -1) {
    return 'Yesterday';
  }
  return `${weekdayShort(date)}, ${date.getDate()} ${monthShort(date)}`;
}

/** "Just now", "2h ago", "Yesterday", "3 Oct". */
export function formatTimeAgo(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const minutes = Math.floor((now.getTime() - then.getTime()) / 60000);
  if (minutes < 1) {
    return 'Just now';
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const days = dayDiff(then, now);
  if (days === 0) {
    return `${Math.floor(minutes / 60)}h ago`;
  }
  if (days === 1) {
    return 'Yesterday';
  }
  return `${then.getDate()} ${monthShort(then)}`;
}

/** "Good morning" / "Good afternoon" / "Good evening". */
export function greeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function formatPhone(phone: string): string {
  if (phone.length !== 10) {
    return phone;
  }
  return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '';
  }
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? '';
}
