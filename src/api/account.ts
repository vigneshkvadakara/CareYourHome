import { mockRequest } from './client';
import { mutateDb, readSessionDb, type UserDb } from './db';
import type { AppNotification, NotificationSettings } from '../types/models';
import { uid } from '../utils/id';

export type AccountData = Omit<UserDb, 'version' | 'tickets'>;

/** Everything the signed-in screens need, in one request. */
export function getAccountData(): Promise<AccountData> {
  return mockRequest(async () => {
    const db = await readSessionDb();
    return {
      user: db.user,
      addresses: db.addresses,
      bookings: db.bookings,
      membership: db.membership,
      notifications: db.notifications,
      settings: db.settings,
    };
  });
}

export function updateSettings(
  patch: Partial<NotificationSettings>,
): Promise<NotificationSettings> {
  return mockRequest(() =>
    mutateDb(db => {
      db.settings = { ...db.settings, ...patch };
      return db.settings;
    }),
  );
}

/** Adds an in-app notification inside an existing mutation. */
export function pushNotification(
  db: UserDb,
  notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>,
) {
  db.notifications.unshift({
    ...notification,
    id: uid('n'),
    createdAt: new Date().toISOString(),
    read: false,
  });
}
