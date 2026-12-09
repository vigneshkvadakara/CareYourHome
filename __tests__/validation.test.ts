import {
  digitsOnly,
  isValidEmail,
  isValidMobile,
  isValidPin,
  validateAddress,
} from '../src/utils/validation';

describe('validation', () => {
  it('accepts Indian mobile numbers only', () => {
    expect(isValidMobile('9876543210')).toBe(true);
    expect(isValidMobile('6123456789')).toBe(true);
    expect(isValidMobile('5123456789')).toBe(false);
    expect(isValidMobile('987654321')).toBe(false);
  });

  it('cleans pasted numbers, dropping the +91 prefix', () => {
    expect(digitsOnly('+91 98765-43210', 10)).toBe('9876543210');
    expect(digitsOnly('98765 43210', 10)).toBe('9876543210');
    expect(digitsOnly('12ab34')).toBe('1234');
  });

  it('validates PIN codes and emails', () => {
    expect(isValidPin('682030')).toBe(true);
    expect(isValidPin('082030')).toBe(false);
    expect(isValidPin('68203')).toBe(false);
    expect(isValidEmail('anita@example.com')).toBe(true);
    expect(isValidEmail('anita@example')).toBe(false);
  });

  it('reports missing address fields', () => {
    const errors = validateAddress({
      label: 'Home',
      line1: '',
      street: 'MG Road',
      city: '',
      pin: '123',
      contactPhone: '123',
    });
    expect(Object.keys(errors).sort()).toEqual(['city', 'contactPhone', 'line1', 'pin']);
  });
});
