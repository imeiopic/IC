import { beforeEach, describe, expect, it, vi } from 'vitest';

const { setDocMock, updateDocMock, serverTimestampMock } = vi.hoisted(() => ({
  setDocMock: vi.fn(),
  updateDocMock: vi.fn(),
  serverTimestampMock: vi.fn(() => 'server-time'),
}));

vi.mock('../firebase', () => ({
  db: {}
}));

vi.mock('firebase/firestore', () => ({
  doc: vi.fn((...segments: string[]) => ({ path: segments.join('/') })),
  serverTimestamp: serverTimestampMock,
  setDoc: setDocMock,
  updateDoc: updateDocMock,
}));

import { persistEntityIdentityProfile } from './entityProfile';

describe('persistEntityIdentityProfile', () => {
  beforeEach(() => {
    setDocMock.mockReset();
    updateDocMock.mockReset();
    serverTimestampMock.mockReset();
    serverTimestampMock.mockImplementation(() => 'server-time');
  });

  it('writes a rich identity profile to the entity and user profile records', async () => {
    await persistEntityIdentityProfile('entity-1', {
      fullName: 'Ada Lovelace',
      biometricVerified: true,
      location: {
        city: 'London',
        region: 'England',
        lat: 51.5,
        lng: -0.1,
        locality: 'GB:London',
      },
      biometricImagePath: 'users/entity-1/01.img',
      groundingContext: {
        connectionPulse: {
          bluetooth: { supported: true, available: true, status: 'AVAILABLE' },
          wifi: { supported: true, networkType: 'wifi', local: true, status: 'LOCAL_WIFI' },
        },
        selfGroundingPurchased: true,
      },
    });

    expect(setDocMock).toHaveBeenCalledTimes(2);
    expect(setDocMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('entities/entity-1/profile/main') }),
      expect.objectContaining({
        fullName: 'Ada Lovelace',
        status: 'Grounded_Node',
        biometricVerified: true,
        identityProfileVersion: 2,
        groundingContext: expect.objectContaining({
          connectionPulse: expect.objectContaining({
            bluetooth: expect.objectContaining({ status: 'AVAILABLE' }),
            wifi: expect.objectContaining({ status: 'LOCAL_WIFI' }),
          }),
          selfGroundingPurchased: true,
        }),
      }),
      { merge: true }
    );
    expect(setDocMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('users/entity-1/profile/main') }),
      expect.objectContaining({
        onboarded: true,
        displayName: 'Ada Lovelace',
      }),
      { merge: true }
    );
    expect(updateDocMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('users/entity-1') }),
      expect.objectContaining({ fullName: 'Ada Lovelace' })
    );
  });
});
