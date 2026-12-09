import { getPlan, plansIncluding, type Plan } from '../data/plans';
import type { Booking, Membership, ServiceId } from '../types/models';
import { addMonths, parseISODate, startOfDay } from './format';

export interface Cycle {
  start: Date;
  end: Date; // exclusive
}

/** Allowances reset monthly from the membership start date (also for yearly billing). */
export function getCurrentCycle(
  membership: Membership,
  now = new Date(),
): Cycle {
  const start = parseISODate(membership.startDate);
  const today = startOfDay(now);
  if (today < start) {
    return { start, end: addMonths(start, 1) };
  }
  let months = 0;
  while (addMonths(start, months + 1) <= today) {
    months++;
  }
  return { start: addMonths(start, months), end: addMonths(start, months + 1) };
}

/**
 * Plan visits used in the cycle containing `at`, per service.
 * Cancelled bookings give the visit back.
 */
export function getUsage(
  bookings: Booking[],
  membership: Membership | null,
  at = new Date(),
): Partial<Record<ServiceId, number>> {
  if (!membership) {
    return {};
  }
  const { start, end } = getCurrentCycle(membership, at);
  const usage: Partial<Record<ServiceId, number>> = {};
  for (const b of bookings) {
    if (b.coverage !== 'plan' || b.status === 'cancelled' || !b.date) {
      continue;
    }
    const date = parseISODate(b.date);
    if (date >= start && date < end) {
      usage[b.serviceId] = (usage[b.serviceId] ?? 0) + 1;
    }
  }
  return usage;
}

export type Coverage =
  | {
      kind: 'covered';
      plan: Plan;
      allowance: number;
      remaining: number;
      pendingActivation: boolean;
    }
  | { kind: 'exhausted'; plan: Plan; allowance: number }
  | { kind: 'notInTier'; plan: Plan; eligiblePlans: Plan[] }
  | { kind: 'noMembership'; eligiblePlans: Plan[] }
  | { kind: 'request' };

/**
 * What a booking for `serviceId` on date `at` would be covered by.
 * Pass the visit date as `at` so a visit in next month's cycle uses next month's allowance.
 */
export function getCoverage(
  serviceId: ServiceId,
  membership: Membership | null,
  bookings: Booking[],
  at = new Date(),
): Coverage {
  if (serviceId === 'other') {
    return { kind: 'request' };
  }
  const eligiblePlans = plansIncluding(serviceId);
  if (!membership) {
    return { kind: 'noMembership', eligiblePlans };
  }
  const plan = getPlan(membership.planId);
  const allowance = plan.allowances[serviceId] ?? 0;
  if (allowance === 0) {
    return {
      kind: 'notInTier',
      plan,
      eligiblePlans: eligiblePlans.filter(p => p.monthlyPrice > plan.monthlyPrice),
    };
  }
  const used = getUsage(bookings, membership, at)[serviceId] ?? 0;
  const remaining = Math.max(allowance - used, 0);
  if (remaining === 0) {
    return { kind: 'exhausted', plan, allowance };
  }
  return {
    kind: 'covered',
    plan,
    allowance,
    remaining,
    pendingActivation: membership.status === 'pending',
  };
}
