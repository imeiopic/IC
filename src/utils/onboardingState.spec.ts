import { describe, expect, it } from 'vitest';
import { isReturningOnboardingUser } from './onboardingState';

describe('onboarding user state detection', () => {
  it('treats biometric enrollment or grounded status as a returning user', () => {
    expect(isReturningOnboardingUser({ biometricEnrolled: true })).toBe(true);
    expect(isReturningOnboardingUser({ biometricVerified: true })).toBe(true);
    expect(isReturningOnboardingUser({ status: 'Grounded_Node' })).toBe(true);
    expect(isReturningOnboardingUser({ biometricDescriptor: Array(128).fill(0.01) })).toBe(true);
    expect(isReturningOnboardingUser({ biometricDescriptor: [0.1, 0.2] })).toBe(false);
  });

  it('keeps a fresh profile in onboarding mode', () => {
    expect(isReturningOnboardingUser({})).toBe(false);
    expect(isReturningOnboardingUser({ status: 'Draft' })).toBe(false);
  });
});
