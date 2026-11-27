import { beforeEach, describe, expect, it } from 'vitest';
import {
  WORLD_IDENTITY_STORAGE_KEY,
  clearWorldIdentityState,
  persistWorldIdentityState,
  readWorldIdentityState,
} from './worldIdentity';

describe('world identity persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists the world name, face state, and flow step for the onboarding handoff', () => {
    const saved = persistWorldIdentityState({ fullName: 'Aster Stone', faceReady: true, flowStep: 'grounding' });

    expect(saved).toMatchObject({
      fullName: 'Aster Stone',
      faceReady: true,
      flowStep: 'grounding',
    });
    expect(readWorldIdentityState()).toMatchObject({
      fullName: 'Aster Stone',
      faceReady: true,
      flowStep: 'grounding',
    });
    expect(JSON.parse(window.localStorage.getItem(WORLD_IDENTITY_STORAGE_KEY) ?? '{}')).toMatchObject({
      fullName: 'Aster Stone',
      faceReady: true,
      flowStep: 'grounding',
    });
  });

  it('clears invalid or empty state instead of returning stale data', () => {
    window.localStorage.setItem(WORLD_IDENTITY_STORAGE_KEY, '{not-valid-json');
    expect(readWorldIdentityState()).toBeNull();
    expect(window.localStorage.getItem(WORLD_IDENTITY_STORAGE_KEY)).toBeNull();

    persistWorldIdentityState({ fullName: '', faceReady: false });
    expect(readWorldIdentityState()).toBeNull();
    expect(window.localStorage.getItem(WORLD_IDENTITY_STORAGE_KEY)).toBeNull();

    clearWorldIdentityState();
    expect(readWorldIdentityState()).toBeNull();
  });
});
