import { describe, expect, it } from 'vitest';
import { resolveOnboardingUserId } from './resolveOnboardingUser';

describe('resolveOnboardingUserId', () => {
  it('returns the immediate uid when it is already available', async () => {
    const authStub = {
      currentUser: { uid: 'abc123' },
    } as any;

    const authStateChangedImpl = (_auth: unknown, _observer: (user: any) => void) => () => undefined;

    await expect(resolveOnboardingUserId(authStub, null, 20, authStateChangedImpl as any)).resolves.toBe('abc123');
  });

  it('returns a uid once auth emits a user', async () => {
    const authStub = {
      currentUser: null,
    } as any;

    const authStateChangedImpl = (_auth: unknown, observer: (user: any) => void) => {
      observer({ uid: 'user-456' });
      return () => undefined;
    };

    await expect(resolveOnboardingUserId(authStub, null, 20, authStateChangedImpl as any)).resolves.toBe('user-456');
  });

  it('returns null when auth never resolves a user before the timeout', async () => {
    const authStub = {
      currentUser: null,
    } as any;

    const authStateChangedImpl = (_auth: unknown, _observer: (user: any) => void) => () => undefined;

    await expect(resolveOnboardingUserId(authStub, null, 20, authStateChangedImpl as any)).resolves.toBeNull();
  });
});
