import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Address,
  AppNotification,
  Booking,
  Membership,
  NotificationSettings,
  SupportTicket,
  User,
} from '../types/models';
import { ApiError } from './client';

/** Everything the mock backend stores for one phone number. */
export interface UserDb {
  version: 1;
  user: User;
  addresses: Address[];
  bookings: Booking[];
  membership: Membership | null;
  notifications: AppNotification[];
  tickets: SupportTicket[];
  settings: NotificationSettings;
}

const SESSION_KEY = 'cyh:session';
const ONBOARDED_KEY = 'cyh:onboarded';
const dbKey = (phone: string) => `cyh:db:${phone}`;

let sessionPhone: string | null = null;

export async function loadSession(): Promise<string | null> {
  sessionPhone = await AsyncStorage.getItem(SESSION_KEY);
  return sessionPhone;
}

export async function saveSession(phone: string): Promise<void> {
  sessionPhone = phone;
  await AsyncStorage.setItem(SESSION_KEY, phone);
}

export async function clearSession(): Promise<void> {
  sessionPhone = null;
  await AsyncStorage.removeItem(SESSION_KEY);
}

export function requireSession(): string {
  if (!sessionPhone) {
    throw new ApiError('Your session has ended. Please sign in again.', 'auth');
  }
  return sessionPhone;
}

export async function readDb(phone: string): Promise<UserDb | null> {
  const raw = await AsyncStorage.getItem(dbKey(phone));
  return raw ? (JSON.parse(raw) as UserDb) : null;
}

export async function writeDb(phone: string, db: UserDb): Promise<void> {
  await AsyncStorage.setItem(dbKey(phone), JSON.stringify(db));
}

export async function deleteDb(phone: string): Promise<void> {
  await AsyncStorage.removeItem(dbKey(phone));
}

/** Reads the signed-in user's data, or throws if it is missing. */
export async function readSessionDb(): Promise<UserDb> {
  const db = await readDb(requireSession());
  if (!db) {
    throw new ApiError('We couldn’t find your account. Please sign in again.', 'auth');
  }
  return db;
}

// Writes are serialised so overlapping mutations never overwrite each other.
let writeQueue: Promise<unknown> = Promise.resolve();

/** Applies `mutate` to the signed-in user's data and persists the result. */
export function mutateDb<T>(mutate: (db: UserDb) => T): Promise<T> {
  const run = writeQueue.then(async () => {
    const phone = requireSession();
    const db = await readSessionDb();
    const result = mutate(db);
    await writeDb(phone, db);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

export async function getOnboarded(): Promise<boolean> {
  return (await AsyncStorage.getItem(ONBOARDED_KEY)) === 'true';
}

export async function setOnboarded(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDED_KEY, 'true');
}
