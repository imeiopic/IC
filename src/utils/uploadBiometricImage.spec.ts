import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { uploadBiometricImageWithTimeout } from './uploadBiometricImage';

describe('uploadBiometricImageWithTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not leave a late upload rejection unhandled when the timeout wins', async () => {
    const unhandledRejections: unknown[] = [];
    const onUnhandledRejection = (reason: unknown) => {
      unhandledRejections.push(reason);
    };

    process.on('unhandledRejection', onUnhandledRejection);

    try {
      const upload = () => new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Could not establish connection. Receiving end does not exist.')), 20);
      });

      const resultPromise = uploadBiometricImageWithTimeout(upload, 5);
      vi.advanceTimersByTime(5);

      await expect(resultPromise).resolves.toEqual({ ok: false, timedOut: true });

      vi.advanceTimersByTime(20);
      await Promise.resolve();

      expect(unhandledRejections).toHaveLength(0);
    } finally {
      process.off('unhandledRejection', onUnhandledRejection);
    }
  });

  it('treats runtime transport errors as non-fatal upload failures', async () => {
    const upload = () => Promise.reject(new Error('Could not establish connection. Receiving end does not exist.'));

    await expect(uploadBiometricImageWithTimeout(upload, 50)).resolves.toEqual({ ok: false, timedOut: false });
  });

  it('treats plain-object runtime transport errors as non-fatal upload failures', async () => {
    const upload = () => Promise.reject({ message: 'Could not establish connection. Receiving end does not exist.' });

    await expect(uploadBiometricImageWithTimeout(upload, 50)).resolves.toEqual({ ok: false, timedOut: false });
  });
});
