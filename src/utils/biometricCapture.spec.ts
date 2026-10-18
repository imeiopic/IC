import { describe, expect, it } from 'vitest';
import { isValidBiometricHash } from './biometricCapture';

describe('isValidBiometricHash', () => {
  it('accepts a 64-character SHA-256 hex digest', () => {
    expect(isValidBiometricHash('a'.repeat(64))).toBe(true);
  });

  it('rejects missing, malformed, or incorrectly sized values', () => {
    expect(isValidBiometricHash(null)).toBe(false);
    expect(isValidBiometricHash('not-a-hash')).toBe(false);
    expect(isValidBiometricHash('a'.repeat(63))).toBe(false);
    expect(isValidBiometricHash('g'.repeat(64))).toBe(false);
  });
});
