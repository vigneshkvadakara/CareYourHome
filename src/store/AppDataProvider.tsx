import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getAccountData, updateSettings } from '../api/account';
import * as addressesApi from '../api/addresses';
import * as bookingsApi from '../api/bookings';
import { errorMessage } from '../api/client';
import * as membershipApi from '../api/membership';
import * as notificationsApi from '../api/notifications';
import * as supportApi from '../api/support';
import type {
  Address,
  AddressInput,
  AppNotification,
  BillingCycle,
  Booking,
  Membership,
  NotificationSettings,
  PlanId,
} from '../types/models';
import { DEFAULT_SETTINGS } from '../data/seed';
import { useAuth } from './AuthProvider';

type LoadStatus = 'loading' | 'ready' | 'error';

interface DataState {
  status: LoadStatus;
  error: string | null;
  refreshing: boolean;
  bookings: Booking[];
  membership: Membership | null;
  addresses: Address[];
  notifications: AppNotification[];
  settings: NotificationSettings;
}

interface AppDataValue extends DataState {
  unreadCount: number;
  defaultAddress: Address | undefined;
  reload: () => Promise<void>;
  refresh: () => Promise<void>;
  createBooking: (
    input: bookingsApi.CreateBookingInput,
  ) => Promise<bookingsApi.CreateBookingResult>;
  cancelBooking: (id: string, reason?: string) => Promise<Booking>;
  rescheduleBooking: (id: string, date: string, slotId: string) => Promise<Booking>;
  rateBooking: (id: string, stars: number, comment?: string) => Promise<Booking>;
  requestMembership: (planId: PlanId, cycle: BillingCycle) => Promise<Membership>;
  saveAddress: (input: AddressInput) => Promise<Address[]>;
  removeAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => Promise<void>;
  submitOtherRequest: (input: supportApi.OtherRequestInput) => Promise<Booking>;
  updateSettings: (patch: Partial<NotificationSettings>) => Promise<void>;
}

const AppDataContext = createContext<AppDataValue | null>(null);

const EMPTY: DataState = {
  status: 'loading',
  error: null,
  refreshing: false,
  bookings: [],
  membership: null,
  addresses: [],
  notifications: [],
  settings: DEFAULT_SETTINGS,
};

function upsertBooking(list: Booking[], booking: Booking): Booking[] {
  const exists = list.some(b => b.id === booking.id);
  return exists
    ? list.map(b => (b.id === booking.id ? booking : b))
    : [booking, ...list];
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const { status: authStatus, user } = useAuth();
  const [state, setState] = useState<DataState>(EMPTY);
  const phone = user?.phone;
  const phoneRef = useRef(phone);
  phoneRef.current = phone;

  const fetchAll = useCallback(async (mode: 'load' | 'refresh' | 'sync') => {
    const requestedFor = phoneRef.current;
    if (mode === 'load') {
      setState(s => ({ ...s, status: 'loading', error: null }));
    } else if (mode === 'refresh') {
      setState(s => ({ ...s, refreshing: true }));
    }
    try {
      const data = await getAccountData();
      if (phoneRef.current !== requestedFor) {
        return;
      }
      setState({
        status: 'ready',
        error: null,
        refreshing: false,
        bookings: data.bookings,
        membership: data.membership,
        addresses: data.addresses,
        notifications: data.notifications,
        settings: data.settings,
      });
    } catch (e) {
      if (phoneRef.current !== requestedFor) {
        return;
      }
      setState(s =>
        mode === 'load'
          ? { ...s, status: 'error', error: errorMessage(e), refreshing: false }
          : { ...s, refreshing: false },
      );
      if (mode === 'refresh') {
        throw e;
      }
    }
  }, []);

  useEffect(() => {
    if (authStatus === 'signedIn' && phone) {
      fetchAll('load');
    } else {
      setState(EMPTY);
    }
  }, [authStatus, phone, fetchAll]);

  /** Background refetch so server-side side effects (e.g. new notifications) show up. */
  const syncQuietly = useCallback(() => {
    fetchAll('sync').catch(() => undefined);
  }, [fetchAll]);

  const reload = useCallback(() => fetchAll('load'), [fetchAll]);
  const refresh = useCallback(() => fetchAll('refresh'), [fetchAll]);

  const createBooking = useCallback<AppDataValue['createBooking']>(
    async input => {
      const result = await bookingsApi.createBooking(input);
      setState(s => ({
        ...s,
        bookings: upsertBooking(s.bookings, result.booking),
        membership: result.membership,
      }));
      syncQuietly();
      return result;
    },
    [syncQuietly],
  );

  const applyBooking = useCallback(
    (booking: Booking) => {
      setState(s => ({ ...s, bookings: upsertBooking(s.bookings, booking) }));
      syncQuietly();
      return booking;
    },
    [syncQuietly],
  );

  const cancelBooking = useCallback<AppDataValue['cancelBooking']>(
    async (id, reason) => applyBooking(await bookingsApi.cancelBooking(id, reason)),
    [applyBooking],
  );

  const rescheduleBooking = useCallback<AppDataValue['rescheduleBooking']>(
    async (id, date, slotId) =>
      applyBooking(await bookingsApi.rescheduleBooking(id, date, slotId)),
    [applyBooking],
  );

  const rateBooking = useCallback<AppDataValue['rateBooking']>(
    async (id, stars, comment) => {
      const booking = await bookingsApi.rateBooking(id, stars, comment);
      setState(s => ({ ...s, bookings: upsertBooking(s.bookings, booking) }));
      return booking;
    },
    [],
  );

  const requestMembership = useCallback<AppDataValue['requestMembership']>(
    async (planId, cycle) => {
      const membership = await membershipApi.requestMembership(planId, cycle);
      setState(s => ({ ...s, membership }));
      syncQuietly();
      return membership;
    },
    [syncQuietly],
  );

  const saveAddress = useCallback<AppDataValue['saveAddress']>(async input => {
    const addresses = await addressesApi.saveAddress(input);
    setState(s => ({ ...s, addresses }));
    return addresses;
  }, []);

  const removeAddress = useCallback(async (id: string) => {
    const addresses = await addressesApi.removeAddress(id);
    setState(s => ({ ...s, addresses }));
  }, []);

  const setDefaultAddress = useCallback(async (id: string) => {
    const addresses = await addressesApi.setDefaultAddress(id);
    setState(s => ({ ...s, addresses }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    // Optimistic: reading a notification should feel instant.
    setState(s => ({
      ...s,
      notifications: s.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
    notificationsApi.markNotificationRead(id).catch(() => undefined);
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const notifications = await notificationsApi.markAllNotificationsRead();
    setState(s => ({ ...s, notifications }));
  }, []);

  const submitOtherRequest = useCallback<AppDataValue['submitOtherRequest']>(
    async input => applyBooking(await supportApi.submitOtherRequest(input)),
    [applyBooking],
  );

  const saveSettings = useCallback(async (patch: Partial<NotificationSettings>) => {
    setState(s => ({ ...s, settings: { ...s.settings, ...patch } }));
    try {
      const settings = await updateSettings(patch);
      setState(s => ({ ...s, settings }));
    } catch (e) {
      // Roll back the optimistic toggle.
      setState(s => {
        const reverted = { ...s.settings };
        (Object.keys(patch) as (keyof NotificationSettings)[]).forEach(k => {
          reverted[k] = !patch[k];
        });
        return { ...s, settings: reverted };
      });
      throw e;
    }
  }, []);

  const value = useMemo<AppDataValue>(
    () => ({
      ...state,
      unreadCount: state.notifications.filter(n => !n.read).length,
      defaultAddress:
        state.addresses.find(a => a.isDefault) ?? state.addresses[0],
      reload,
      refresh,
      createBooking,
      cancelBooking,
      rescheduleBooking,
      rateBooking,
      requestMembership,
      saveAddress,
      removeAddress,
      setDefaultAddress,
      markNotificationRead,
      markAllNotificationsRead,
      submitOtherRequest,
      updateSettings: saveSettings,
    }),
    [
      state,
      reload,
      refresh,
      createBooking,
      cancelBooking,
      rescheduleBooking,
      rateBooking,
      requestMembership,
      saveAddress,
      removeAddress,
      setDefaultAddress,
      markNotificationRead,
      markAllNotificationsRead,
      submitOtherRequest,
      saveSettings,
    ],
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData(): AppDataValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
