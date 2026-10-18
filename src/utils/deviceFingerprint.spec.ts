import { beforeEach, describe, expect, it, vi } from 'vitest';
import { describeCurrentDevice } from './deviceFingerprint';

describe('describeCurrentDevice', () => {
  beforeEach(() => {
    window.localStorage.clear();
    Object.defineProperty(window, 'screen', {
      value: { width: 1440, height: 900 },
      configurable: true,
    });
    Object.defineProperty(window.navigator, 'userAgent', { value: 'SpecAgent', configurable: true });
    Object.defineProperty(window.navigator, 'language', { value: 'en-US', configurable: true });
    Object.defineProperty(window.navigator, 'platform', { value: 'Linux x86_64', configurable: true });
    Object.defineProperty(window.navigator, 'vendor', { value: 'SpecVendor', configurable: true });
    vi.stubGlobal('crypto', {
      randomUUID: () => 'device-uuid',
      subtle: {
        digest: vi.fn(async () => new Uint8Array([1, 2, 3, 4]).buffer),
      },
    });
  });

  it('returns a stable installation id and hashed fingerprint metadata', async () => {
    const result = await describeCurrentDevice();

    expect(result.deviceId).toBe('device-uuid');
    expect(result.label).toContain('Linux x86_64');
    expect(result.fingerprintHash).toBe('01020304');
    expect(window.localStorage.getItem('iopic-device-installation-id')).toBe('device-uuid');
  });
});