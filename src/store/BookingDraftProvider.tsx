import React, { createContext, useContext, useMemo, useReducer } from 'react';
import type { ServiceId } from '../types/models';
import {
  createDraft,
  draftReducer,
  type BookingDraft,
  type DraftAction,
} from './bookingDraft';

interface DraftContextValue {
  draft: BookingDraft;
  dispatch: React.Dispatch<DraftAction>;
}

const DraftContext = createContext<DraftContextValue | null>(null);

export function BookingDraftProvider({
  serviceId,
  subServiceId,
  addressId,
  children,
}: {
  serviceId: ServiceId;
  subServiceId?: string;
  addressId?: string;
  children: React.ReactNode;
}) {
  const [draft, dispatch] = useReducer(
    draftReducer,
    createDraft(serviceId, subServiceId, addressId),
  );
  const value = useMemo(() => ({ draft, dispatch }), [draft]);
  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useBookingDraft(): DraftContextValue {
  const ctx = useContext(DraftContext);
  if (!ctx) {
    throw new Error('useBookingDraft must be used inside BookingDraftProvider');
  }
  return ctx;
}
