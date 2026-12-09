import type { AddressInput } from '../types/models';

/** Indian mobile: 10 digits starting 6–9. */
export function isValidMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(value);
}

/** Indian PIN code: 6 digits, not starting with 0. */
export function isValidPin(value: string): boolean {
  return /^[1-9]\d{5}$/.test(value);
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Strips everything except digits (handles pasted "+91 98765-43210"). */
export function digitsOnly(value: string, max?: number): string {
  let digits = value.replace(/\D/g, '');
  if (max !== undefined && digits.length > max && digits.startsWith('91')) {
    digits = digits.slice(digits.length - max);
  }
  return max !== undefined ? digits.slice(0, max) : digits;
}

export type AddressErrors = Partial<Record<keyof AddressInput, string>>;

export function validateAddress(input: AddressInput): AddressErrors {
  const errors: AddressErrors = {};
  if (!input.line1.trim()) {
    errors.line1 = 'Please enter your house or flat details';
  }
  if (!input.street.trim()) {
    errors.street = 'Please enter the street or area';
  }
  if (!input.city.trim()) {
    errors.city = 'Please enter your city';
  }
  if (!isValidPin(input.pin)) {
    errors.pin = 'Enter a valid 6-digit PIN code';
  }
  if (input.contactPhone && !isValidMobile(input.contactPhone)) {
    errors.contactPhone = 'Enter a valid 10-digit mobile number';
  }
  return errors;
}
