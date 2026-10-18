import { describe, expect, it, vi } from 'vitest';
import { resolveOnboardingUserId } from '../../src/utils/resolveOnboardingUser';

describe('resolveOnboardingUserId', () => {
  it('returns null when auth never resolves a user before the timeout', async () => {
    const authStub = {
      currentUser: null,
    } as any;

    const onAuthStateChanged = vi.fn(() => () => undefined);

    const module = await import('firebase/auth');
    vi.spyOn(module, 'onAuthStateChanged').mockImplementation(onAuthStateChanged as any);

    await expect(resolveOnboardingUserId(authStub, null, 20)).resolves.toBeNull();
  });
});
