import { getService, questionsFor } from '../data/services';
import type { BillingCycle, PlanId, ServiceId } from '../types/models';

export interface BookingDraft {
  serviceId: ServiceId;
  subServiceId?: string;
  answers: Record<string, string>;
  date?: string;
  slotId?: string;
  addressId?: string;
  instructionTags: string[];
  instructions: string;
  planSelection?: { planId: PlanId; cycle: BillingCycle };
}

export type DraftAction =
  | { type: 'selectSubService'; subServiceId: string }
  | { type: 'answer'; questionId: string; option: string }
  | { type: 'selectDate'; date: string }
  | { type: 'selectSlot'; slotId: string }
  | { type: 'selectAddress'; addressId: string }
  | { type: 'toggleInstructionTag'; tag: string }
  | { type: 'setInstructions'; text: string }
  | { type: 'selectPlan'; planId: PlanId; cycle: BillingCycle };

export const INSTRUCTION_TAGS = [
  'Elderly person at home',
  'Pets at home',
  'Call before arriving',
  'Key with neighbour',
];

export function createDraft(
  serviceId: ServiceId,
  subServiceId?: string,
  addressId?: string,
): BookingDraft {
  return {
    serviceId,
    subServiceId,
    answers: {},
    addressId,
    instructionTags: [],
    instructions: '',
  };
}

export function draftReducer(
  state: BookingDraft,
  action: DraftAction,
): BookingDraft {
  switch (action.type) {
    case 'selectSubService': {
      // Drop answers to questions that don't apply to the new sub-service.
      const allowed = new Set(
        questionsFor(getService(state.serviceId), action.subServiceId).map(
          q => q.id,
        ),
      );
      const answers = Object.fromEntries(
        Object.entries(state.answers).filter(([id]) => allowed.has(id)),
      );
      return { ...state, subServiceId: action.subServiceId, answers };
    }
    case 'answer':
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: action.option },
      };
    case 'selectDate':
      // A slot may not exist on the new day, so pick it again.
      return state.date === action.date
        ? state
        : { ...state, date: action.date, slotId: undefined };
    case 'selectSlot':
      return { ...state, slotId: action.slotId };
    case 'selectAddress':
      return { ...state, addressId: action.addressId };
    case 'toggleInstructionTag': {
      const has = state.instructionTags.includes(action.tag);
      return {
        ...state,
        instructionTags: has
          ? state.instructionTags.filter(t => t !== action.tag)
          : [...state.instructionTags, action.tag],
      };
    }
    case 'setInstructions':
      return { ...state, instructions: action.text };
    case 'selectPlan':
      return {
        ...state,
        planSelection: { planId: action.planId, cycle: action.cycle },
      };
  }
}

/** Step 1 is complete once a sub-service and all its questions are answered. */
export function isDetailsComplete(draft: BookingDraft): boolean {
  if (!draft.subServiceId) {
    return false;
  }
  return questionsFor(getService(draft.serviceId), draft.subServiceId).every(
    q => !!draft.answers[q.id],
  );
}

export function isScheduleComplete(draft: BookingDraft): boolean {
  return !!draft.date && !!draft.slotId;
}

export function composeInstructions(draft: BookingDraft): string | undefined {
  const parts = [...draft.instructionTags];
  if (draft.instructions.trim()) {
    parts.push(draft.instructions.trim());
  }
  return parts.length ? parts.join('. ') : undefined;
}
