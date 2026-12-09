import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAccountData } from '../src/api/account';
import { saveAddress } from '../src/api/addresses';
import { logout, restoreSession, verifyOtp } from '../src/api/auth';
import { cancelBooking, createBooking } from '../src/api/bookings';
import { ApiError, configureMock } from '../src/api/client';
import { requestMembership } from '../src/api/membership';
import { submitOtherRequest } from '../src/api/support';
import { DEMO_PHONE } from '../src/data/seed';
import { getCoverage } from '../src/utils/coverage';
import { addDays, toISODate } from '../src/utils/format';

const NEW_PHONE = '9123456789';
const inDays = (n: number) => toISODate(addDays(new Date(), n));

beforeEach(async () => {
  configureMock({ minLatency: 0, maxLatency: 0, failureRate: 0 });
  await AsyncStorage.clear();
  await logout();
});

async function addHome() {
  const addresses = await saveAddress({
    label: 'Home',
    line1: 'Flat 2A',
    street: 'MG Road',
    city: 'Kochi',
    pin: '682016',
  });
  return addresses[0];
}

describe('auth', () => {
  it('rejects a wrong code', async () => {
    await expect(verifyOtp(NEW_PHONE, '0000')).rejects.toBeInstanceOf(ApiError);
  });

  it('creates a new account that needs a profile, and restores the session', async () => {
    const result = await verifyOtp(NEW_PHONE, '1234');
    expect(result.needsProfile).toBe(true);
    expect((await restoreSession())?.phone).toBe(NEW_PHONE);
  });

  it('seeds the demo member account', async () => {
    const result = await verifyOtp(DEMO_PHONE, '1234');
    expect(result.needsProfile).toBe(false);
    const data = await getAccountData();
    expect(data.membership?.planId).toBe('careplus');
    expect(data.bookings.length).toBeGreaterThan(3);
    expect(data.addresses).toHaveLength(2);
  });
});

describe('bookings', () => {
  it('creates a pending membership and booking for a non-member', async () => {
    await verifyOtp(NEW_PHONE, '1234');
    const home = await addHome();
    expect(home.isDefault).toBe(true);

    const { booking, membership } = await createBooking({
      serviceId: 'cleaning',
      subServiceId: 'general',
      answers: { propertyType: 'Apartment', size: '2 BHK' },
      date: inDays(2),
      slotId: '10-12',
      addressId: home.id,
      coverage: 'plan',
      planSelection: { planId: 'basic', cycle: 'yearly' },
    });

    expect(booking.id).toMatch(/^CYH-\d{6}-\d{4}$/);
    expect(booking.status).toBe('pending');
    expect(membership).toMatchObject({ planId: 'basic', status: 'pending', price: 9990 });

    const data = await getAccountData();
    expect(data.notifications[0].title).toBe('Booking request received');
  });

  it('confirms covered visits for an active member and gives visits back on cancel', async () => {
    await verifyOtp(DEMO_PHONE, '1234');
    let data = await getAccountData();
    const date = inDays(3);
    const before = getCoverage('electrical', data.membership, data.bookings, new Date(date));
    expect(before.kind).toBe('covered');

    const { booking } = await createBooking({
      serviceId: 'electrical',
      subServiceId: 'repairs',
      answers: { items: '1–2' },
      date,
      slotId: '14-16',
      addressId: data.addresses[0].id,
      coverage: 'plan',
    });
    expect(booking.status).toBe('confirmed');

    data = await getAccountData();
    const after = getCoverage('electrical', data.membership, data.bookings, new Date(date));
    if (before.kind === 'covered' && after.kind !== 'request') {
      expect(after.kind === 'covered' ? after.remaining : 0).toBe(before.remaining - 1);
    }

    await cancelBooking(booking.id);
    data = await getAccountData();
    const restored = getCoverage('electrical', data.membership, data.bookings, new Date(date));
    expect(restored).toMatchObject({ kind: 'covered', remaining: (before as { remaining: number }).remaining });
  });

  it('refuses plan coverage once the allowance is used up', async () => {
    await verifyOtp(DEMO_PHONE, '1234');
    const data = await getAccountData();
    // The demo account has already used its single inspection this cycle.
    await expect(
      createBooking({
        serviceId: 'inspection',
        subServiceId: 'property',
        answers: {},
        date: inDays(1),
        slotId: '10-12',
        addressId: data.addresses[0].id,
        coverage: 'plan',
      }),
    ).rejects.toThrow(/isn’t included/);
  });

  it('tracks Other Services requests as pending bookings', async () => {
    await verifyOtp(NEW_PHONE, '1234');
    const home = await addHome();
    const request = await submitOtherRequest({
      details: 'Need someone to water plants twice a week',
      addressId: home.id,
      contactPreference: 'whatsapp',
    });
    expect(request).toMatchObject({ serviceId: 'other', status: 'pending', coverage: 'extra' });
  });
});

describe('membership', () => {
  it('records a plan change for active members', async () => {
    await verifyOtp(DEMO_PHONE, '1234');
    const membership = await requestMembership('premium', 'yearly');
    expect(membership.status).toBe('active');
    expect(membership.pendingChange).toMatchObject({ planId: 'premium', cycle: 'yearly' });
    await expect(requestMembership('careplus', 'monthly')).rejects.toThrow(/already/);
  });
});

describe('mock transport', () => {
  it('simulates network failures', async () => {
    await verifyOtp(NEW_PHONE, '1234');
    configureMock({ failureRate: 1 });
    await expect(getAccountData()).rejects.toMatchObject({ code: 'network' });
  });
});
