import { createDemoDb, createNewUserDb, DEMO_PHONE } from '../data/seed';
import type { User } from '../types/models';
import { isValidMobile } from '../utils/validation';
import { ApiError, mockRequest } from './client';
import {
  clearSession,
  deleteDb,
  loadSession,
  mutateDb,
  readDb,
  requireSession,
  saveSession,
  writeDb,
} from './db';

/** Mock OTP accepted for every number. */
export const DEMO_OTP = '1234';
export const OTP_LENGTH = 4;

export function sendOtp(phone: string): Promise<void> {
  return mockRequest(() => {
    if (!isValidMobile(phone)) {
      throw new ApiError('Please enter a valid 10-digit mobile number.');
    }
  });
}

export interface SignInResult {
  user: User;
  /** True when the profile still needs a name (first sign-in). */
  needsProfile: boolean;
}

export function verifyOtp(phone: string, code: string): Promise<SignInResult> {
  return mockRequest(async () => {
    if (code !== DEMO_OTP) {
      throw new ApiError('That code doesn’t match. Please check and try again.');
    }
    let db = await readDb(phone);
    if (!db) {
      db = phone === DEMO_PHONE ? createDemoDb() : createNewUserDb(phone);
      await writeDb(phone, db);
    }
    await saveSession(phone);
    return { user: db.user, needsProfile: !db.user.name };
  });
}

/** Restores the saved session at launch. Never simulates failures. */
export async function restoreSession(): Promise<User | null> {
  const phone = await loadSession();
  if (!phone) {
    return null;
  }
  const db = await readDb(phone);
  if (!db) {
    await clearSession();
    return null;
  }
  return db.user;
}

export function updateProfile(
  patch: Partial<Pick<User, 'name' | 'email' | 'city'>>,
): Promise<User> {
  return mockRequest(() =>
    mutateDb(db => {
      db.user = { ...db.user, ...patch };
      return db.user;
    }),
  );
}

export function logout(): Promise<void> {
  return clearSession();
}

export function deleteAccount(): Promise<void> {
  return mockRequest(async () => {
    const phone = requireSession();
    await deleteDb(phone);
    await clearSession();
  });
}
