import {
  addMonths,
  formatINR,
  formatPhone,
  formatRelativeDay,
  formatTimeAgo,
  initials,
  parseISODate,
  toISODate,
} from '../src/utils/format';

describe('formatINR', () => {
  it.each([
    [0, '₹0'],
    [999, '₹999'],
    [2499, '₹2,499'],
    [24990, '₹24,990'],
    [124990, '₹1,24,990'],
    [10000000, '₹1,00,00,000'],
    [2082.5, '₹2,083'],
  ])('formats %p as %p', (amount, expected) => {
    expect(formatINR(amount)).toBe(expected);
  });
});

describe('dates', () => {
  it('round-trips ISO dates in local time', () => {
    expect(toISODate(parseISODate('2026-03-09'))).toBe('2026-03-09');
  });

  it('clamps addMonths to the end of shorter months', () => {
    expect(toISODate(addMonths(new Date(2026, 0, 31), 1))).toBe('2026-02-28');
    expect(toISODate(addMonths(new Date(2028, 0, 31), 1))).toBe('2028-02-29');
    expect(toISODate(addMonths(new Date(2026, 10, 15), 2))).toBe('2027-01-15');
  });

  it('labels nearby days relative to now', () => {
    const now = new Date(2026, 9, 7, 10, 0);
    expect(formatRelativeDay('2026-10-07', now)).toBe('Today');
    expect(formatRelativeDay('2026-10-08', now)).toBe('Tomorrow');
    expect(formatRelativeDay('2026-10-12', now)).toBe('Mon, 12 Oct');
  });

  it('formats time ago', () => {
    const now = new Date(2026, 9, 7, 12, 0);
    expect(formatTimeAgo(new Date(2026, 9, 7, 11, 30).toISOString(), now)).toBe('30m ago');
    expect(formatTimeAgo(new Date(2026, 9, 7, 9, 0).toISOString(), now)).toBe('3h ago');
    expect(formatTimeAgo(new Date(2026, 9, 6, 9, 0).toISOString(), now)).toBe('Yesterday');
    expect(formatTimeAgo(new Date(2026, 9, 1, 9, 0).toISOString(), now)).toBe('1 Oct');
  });
});

describe('people', () => {
  it('builds initials', () => {
    expect(initials('Anita Thomas')).toBe('AT');
    expect(initials('  priya  ')).toBe('P');
    expect(initials('Mary Ann Joseph')).toBe('MJ');
    expect(initials('')).toBe('');
  });

  it('formats Indian mobile numbers', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210');
  });
});
