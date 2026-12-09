import type { BillingCycle, PlanId, ServiceId } from '../types/models';

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  /** ₹ per month. Placeholder pricing — edit here. */
  monthlyPrice: number;
  popular?: boolean;
  /** Visits (or trips) included per month, per service. */
  allowances: Partial<Record<ServiceId, number>>;
  perks: string[];
}

/** Yearly billing = 10 × monthly ("2 months free"). */
export const YEARLY_MONTHS_CHARGED = 10;

export const PLANS: Plan[] = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Essential upkeep for your home',
    monthlyPrice: 999,
    allowances: { cleaning: 2, electrical: 1, pumping: 1 },
    perks: ['Verified professionals', 'Phone & WhatsApp support'],
  },
  {
    id: 'careplus',
    name: 'Care+',
    tagline: 'Home and parents, looked after',
    monthlyPrice: 2499,
    popular: true,
    allowances: {
      cleaning: 4,
      inspection: 1,
      parents: 4,
      electrical: 2,
      pumping: 1,
    },
    perks: ['Everything in Basic', 'Visit updates for family'],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Complete care, wherever you are',
    monthlyPrice: 4999,
    allowances: {
      cleaning: 8,
      inspection: 2,
      parents: 8,
      electrical: 4,
      pumping: 2,
      travel: 4,
    },
    perks: [
      'Everything in Care+',
      'Priority scheduling & support',
      'Dedicated care manager',
    ],
  },
];

export function getPlan(id: PlanId): Plan {
  const plan = PLANS.find(p => p.id === id);
  if (!plan) {
    throw new Error(`Unknown plan: ${id}`);
  }
  return plan;
}

export function planPrice(plan: Plan, cycle: BillingCycle): number {
  return cycle === 'monthly'
    ? plan.monthlyPrice
    : plan.monthlyPrice * YEARLY_MONTHS_CHARGED;
}

export function yearlySavings(plan: Plan): number {
  return plan.monthlyPrice * 12 - planPrice(plan, 'yearly');
}

export const YEARLY_SAVINGS_PERCENT = Math.round(
  ((12 - YEARLY_MONTHS_CHARGED) / 12) * 100,
);

export function allowanceUnit(serviceId: ServiceId, count = 2): string {
  const unit = serviceId === 'travel' ? 'trip' : 'visit';
  return count === 1 ? unit : `${unit}s`;
}

/** Plans that include the service, cheapest first. */
export function plansIncluding(serviceId: ServiceId): Plan[] {
  return PLANS.filter(p => (p.allowances[serviceId] ?? 0) > 0);
}

export const LOWEST_MONTHLY_PRICE = Math.min(...PLANS.map(p => p.monthlyPrice));
