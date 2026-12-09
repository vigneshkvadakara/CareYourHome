import type { Address, AddressInput } from '../types/models';
import { uid } from '../utils/id';
import { validateAddress } from '../utils/validation';
import { ApiError, mockRequest } from './client';
import { mutateDb } from './db';

/** Creates or updates an address. Returns the full, updated list. */
export function saveAddress(input: AddressInput): Promise<Address[]> {
  return mockRequest(() =>
    mutateDb(db => {
      if (Object.keys(validateAddress(input)).length > 0) {
        throw new ApiError('Please check the highlighted address fields.');
      }
      const isFirst = db.addresses.length === 0;
      const makeDefault = isFirst || !!input.isDefault;
      if (makeDefault) {
        db.addresses.forEach(a => {
          a.isDefault = false;
        });
      }
      const clean: Omit<Address, 'id' | 'isDefault'> = {
        label: input.label,
        line1: input.line1.trim(),
        street: input.street.trim(),
        landmark: input.landmark?.trim() || undefined,
        city: input.city.trim(),
        pin: input.pin,
        contactName: input.contactName?.trim() || undefined,
        contactPhone: input.contactPhone || undefined,
        coords: input.coords,
      };
      const existing = input.id
        ? db.addresses.find(a => a.id === input.id)
        : undefined;
      if (existing) {
        Object.assign(existing, clean, {
          isDefault: makeDefault || existing.isDefault,
        });
      } else {
        db.addresses.push({ ...clean, id: uid('addr'), isDefault: makeDefault });
      }
      return db.addresses;
    }),
  );
}

export function removeAddress(id: string): Promise<Address[]> {
  return mockRequest(() =>
    mutateDb(db => {
      const removed = db.addresses.find(a => a.id === id);
      db.addresses = db.addresses.filter(a => a.id !== id);
      if (removed?.isDefault && db.addresses[0]) {
        db.addresses[0].isDefault = true;
      }
      return db.addresses;
    }),
  );
}

export function setDefaultAddress(id: string): Promise<Address[]> {
  return mockRequest(() =>
    mutateDb(db => {
      db.addresses.forEach(a => {
        a.isDefault = a.id === id;
      });
      return db.addresses;
    }),
  );
}
