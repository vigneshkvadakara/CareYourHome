import {
  composeInstructions,
  createDraft,
  draftReducer,
  isDetailsComplete,
  isScheduleComplete,
} from '../src/store/bookingDraft';

describe('booking draft', () => {
  it('requires a sub-service and every applicable answer', () => {
    let draft = createDraft('cleaning');
    expect(isDetailsComplete(draft)).toBe(false);
    draft = draftReducer(draft, { type: 'selectSubService', subServiceId: 'general' });
    draft = draftReducer(draft, { type: 'answer', questionId: 'propertyType', option: 'Villa' });
    expect(isDetailsComplete(draft)).toBe(false);
    draft = draftReducer(draft, { type: 'answer', questionId: 'size', option: '3 BHK' });
    expect(isDetailsComplete(draft)).toBe(true);
  });

  it('asks the frequency question only for recurring cleaning and drops it otherwise', () => {
    let draft = createDraft('cleaning', 'recurring');
    draft = draftReducer(draft, { type: 'answer', questionId: 'propertyType', option: 'Villa' });
    draft = draftReducer(draft, { type: 'answer', questionId: 'size', option: '2 BHK' });
    expect(isDetailsComplete(draft)).toBe(false);
    draft = draftReducer(draft, { type: 'answer', questionId: 'frequency', option: 'Weekly' });
    expect(isDetailsComplete(draft)).toBe(true);

    draft = draftReducer(draft, { type: 'selectSubService', subServiceId: 'deep' });
    expect(draft.answers).toEqual({ propertyType: 'Villa', size: '2 BHK' });
  });

  it('clears the time slot when the date changes', () => {
    let draft = createDraft('electrical');
    draft = draftReducer(draft, { type: 'selectDate', date: '2026-10-09' });
    draft = draftReducer(draft, { type: 'selectSlot', slotId: '10-12' });
    expect(isScheduleComplete(draft)).toBe(true);
    draft = draftReducer(draft, { type: 'selectDate', date: '2026-10-09' });
    expect(draft.slotId).toBe('10-12');
    draft = draftReducer(draft, { type: 'selectDate', date: '2026-10-10' });
    expect(draft.slotId).toBeUndefined();
  });

  it('combines instruction chips with free text', () => {
    let draft = createDraft('parents');
    expect(composeInstructions(draft)).toBeUndefined();
    draft = draftReducer(draft, { type: 'toggleInstructionTag', tag: 'Pets at home' });
    draft = draftReducer(draft, { type: 'toggleInstructionTag', tag: 'Call before arriving' });
    draft = draftReducer(draft, { type: 'toggleInstructionTag', tag: 'Pets at home' });
    draft = draftReducer(draft, { type: 'setInstructions', text: '  Gate code 1234 ' });
    expect(composeInstructions(draft)).toBe('Call before arriving. Gate code 1234');
  });
});
