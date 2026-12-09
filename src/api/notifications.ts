import type { AppNotification } from '../types/models';
import { mockRequest } from './client';
import { mutateDb } from './db';

/** Read receipts are fire-and-forget, so they never simulate failures. */
export function markNotificationRead(id: string): Promise<AppNotification[]> {
  return mockRequest(
    () =>
      mutateDb(db => {
        const n = db.notifications.find(item => item.id === id);
        if (n) {
          n.read = true;
        }
        return db.notifications;
      }),
    { failable: false },
  );
}

export function markAllNotificationsRead(): Promise<AppNotification[]> {
  return mockRequest(() =>
    mutateDb(db => {
      db.notifications.forEach(n => {
        n.read = true;
      });
      return db.notifications;
    }),
  );
}
