import { getPlan, planPrice } from '../data/plans';
import type { BillingCycle, Membership, PlanId } from '../types/models';
import { addMonths, toISODate } from '../utils/format';
import { uid } from '../utils/id';
import { pushNotification } from './account';
import { ApiError, mockRequest } from './client';
import { mutateDb, type UserDb } from './db';

/** Creates a pending membership. Payment is collected offline, then the team activates it. */
export function createPendingMembership(
  db: UserDb,
  planId: PlanId,
  cycle: BillingCycle,
  now = new Date(),
): Membership {
  const plan = getPlan(planId);
  const membership: Membership = {
    id: uid('mem'),
    planId,
    cycle,
    status: 'pending',
    price: planPrice(plan, cycle),
    requestedAt: now.toISOString(),
    startDate: toISODate(now),
    renewsOn: toISODate(addMonths(now, cycle === 'monthly' ? 1 : 12)),
  };
  db.membership = membership;
  pushNotification(db, {
    kind: 'membership',
    title: `${plan.name} membership requested`,
    body: 'Thank you! Our team will call you within 24 hours to complete payment and activate your plan.',
  });
  return membership;
}

/**
 * Requests a membership, or a plan change if one already exists.
 * No payment happens in the app.
 */
export function requestMembership(
  planId: PlanId,
  cycle: BillingCycle,
): Promise<Membership> {
  return mockRequest(() =>
    mutateDb(db => {
      const current = db.membership;
      if (!current) {
        return createPendingMembership(db, planId, cycle);
      }
      if (current.planId === planId && current.cycle === cycle) {
        throw new ApiError('You’re already on this plan.');
      }
      const plan = getPlan(planId);
      if (current.status === 'pending') {
        // Not active yet, so simply replace the request.
        return createPendingMembership(db, planId, cycle);
      }
      current.pendingChange = {
        planId,
        cycle,
        requestedAt: new Date().toISOString(),
      };
      pushNotification(db, {
        kind: 'membership',
        title: `Change to ${plan.name} requested`,
        body: 'Our team will call you to confirm the change. Your current plan stays active until then.',
      });
      return { ...current };
    }),
  );
}
