import type { Booking, Membership } from '../src/types/models';
import { getCoverage, getCurrentCycle, getUsage } from '../src/utils/coverage';
import { toISODate } from '../src/utils/format';

const NOW = new Date(2026, 9, 7, 10, 0); // 7 Oct 2026

const membership: Membership = {
  id: 'm1',
  planId: 'careplus',
  cycle: 'monthly',
  status: 'active',
  price: 2499,
  requestedAt: '2026-09-16T00:00:00.000Z',
  startDate: '2026-09-17',
  renewsOn: '2026-10-17',
};

const address = {
  id: 'a1',
  label: 'Home' as const,
  line1: '1',
  street: 'Road',
  city: 'Kochi',
  pin: '682030',
  isDefault: true,
};

function booking(overrides: Partial<Booking>): Booking {
  return {
    id: Math.random().toString(),
    serviceId: 'cleaning',
    answers: {},
    date: '2026-10-08',
    slotId: '10-12',
    address,
    status: 'confirmed',
    coverage: 'plan',
    createdAt: NOW.toISOString(),
    timeline: [],
    ...overrides,
  };
}

describe('getCurrentCycle', () => {
  it('finds the monthly window containing the date', () => {
    const cycle = getCurrentCycle(membership, NOW);
    expect(toISODate(cycle.start)).toBe('2026-09-17');
    expect(toISODate(cycle.end)).toBe('2026-10-17');
  });

  it('rolls over into the next cycle', () => {
    const cycle = getCurrentCycle(membership, new Date(2026, 9, 20));
    expect(toISODate(cycle.start)).toBe('2026-10-17');
    expect(toISODate(cycle.end)).toBe('2026-11-17');
  });
});

describe('getUsage', () => {
  it('counts plan visits in the cycle only', () => {
    const usage = getUsage(
      [
        booking({}),
        booking({ status: 'cancelled' }),
        booking({ coverage: 'extra' }),
        booking({ date: '2026-09-10' }), // previous cycle
        booking({ date: '2026-10-20' }), // next cycle
        booking({ serviceId: 'parents' }),
      ],
      membership,
      NOW,
    );
    expect(usage).toEqual({ cleaning: 1, parents: 1 });
  });
});

describe('getCoverage', () => {
  it('asks non-members to choose a plan that includes the service', () => {
    const coverage = getCoverage('travel', null, [], NOW);
    expect(coverage.kind).toBe('noMembership');
    if (coverage.kind === 'noMembership') {
      expect(coverage.eligiblePlans.map(p => p.id)).toEqual(['premium']);
    }
  });

  it('reports remaining visits when covered', () => {
    const coverage = getCoverage('cleaning', membership, [booking({})], NOW);
    expect(coverage).toMatchObject({ kind: 'covered', allowance: 4, remaining: 3 });
  });

  it('flags services outside the tier and suggests upgrades', () => {
    const coverage = getCoverage('travel', membership, [], NOW);
    expect(coverage.kind).toBe('notInTier');
    if (coverage.kind === 'notInTier') {
      expect(coverage.eligiblePlans.map(p => p.id)).toEqual(['premium']);
    }
  });

  it('flags an exhausted allowance', () => {
    const coverage = getCoverage(
      'inspection',
      membership,
      [booking({ serviceId: 'inspection' })],
      NOW,
    );
    expect(coverage.kind).toBe('exhausted');
  });

  it('uses the allowance of the cycle the visit falls in', () => {
    const coverage = getCoverage(
      'inspection',
      membership,
      [booking({ serviceId: 'inspection' })],
      new Date(2026, 9, 20),
    );
    expect(coverage.kind).toBe('covered');
  });

  it('marks pending memberships and routes Other Services to a request', () => {
    const pending = { ...membership, status: 'pending' as const };
    expect(getCoverage('cleaning', pending, [], NOW)).toMatchObject({
      kind: 'covered',
      pendingActivation: true,
    });
    expect(getCoverage('other', membership, [], NOW).kind).toBe('request');
  });
});
