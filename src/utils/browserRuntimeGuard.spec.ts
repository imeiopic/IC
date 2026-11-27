import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installChromeRuntimeErrorGuard } from './browserRuntimeGuard';

describe('installChromeRuntimeErrorGuard', () => {
  const originalChrome = (globalThis as typeof globalThis & { chrome?: unknown }).chrome;

  beforeEach(() => {
    (globalThis as typeof globalThis & { chrome?: unknown }).chrome = undefined;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    (globalThis as typeof globalThis & { chrome?: unknown }).chrome = originalChrome;
    delete (console as typeof console & { __BROWSER_RUNTIME_GUARD_INSTALLED?: boolean }).__BROWSER_RUNTIME_GUARD_INSTALLED;
  });

  it('swallows runtime.lastError for sendMessage callbacks', () => {
    const runtime = {
      lastError: null as { message: string } | null,
      sendMessage: vi.fn((message: unknown, callback: (response?: unknown) => void) => {
        runtime.lastError = { message: 'The message port closed before a response was received.' };
        callback({ ok: false });
      }),
    };

    (globalThis as typeof globalThis & { chrome?: { runtime: typeof runtime } }).chrome = {
      runtime,
    };

    const callback = vi.fn();

    installChromeRuntimeErrorGuard();
    runtime.sendMessage({ type: 'ping' }, callback);

    expect(callback).toHaveBeenCalledWith(undefined);
  });

  it('swallows Promise rejections for missing receivers', async () => {
    const runtime = {
      lastError: null as { message: string } | null,
      sendMessage: vi.fn((message: unknown) => Promise.reject(new Error('Could not establish connection. Receiving end does not exist.'))),
    };

    (globalThis as typeof globalThis & { chrome?: { runtime: typeof runtime } }).chrome = {
      runtime,
    };

    installChromeRuntimeErrorGuard();

    await expect(runtime.sendMessage({ type: 'ping' })).resolves.toBeUndefined();
  });

  it('suppresses runtime.lastError console warnings', () => {
    installChromeRuntimeErrorGuard();

    const warnCalls: unknown[][] = [];
    const originalWarn = console.warn;
    console.warn = ((...args: unknown[]) => {
      warnCalls.push(args);
    }) as typeof console.warn;

    console.warn('Unchecked runtime.lastError: The message port closed before a response was received.');
    console.warn('The service worker navigation preload request was cancelled before \'preloadResponse\' settled.');
    console.warn('[Firebase] App Check is disabled because VITE_APP_CHECK_SITE_KEY is unset or stale for this project/domain.');

    expect(warnCalls).toHaveLength(0);
    console.warn = originalWarn;
  });

  it('suppresses plain-object browser transport rejections', async () => {
    const runtime = {
      lastError: null as { message: string } | null,
      sendMessage: vi.fn((message: unknown) => Promise.reject({ message: 'Could not establish connection. Receiving end does not exist.' })),
    };

    (globalThis as typeof globalThis & { chrome?: { runtime: typeof runtime } }).chrome = { runtime };
    installChromeRuntimeErrorGuard();

    await expect(runtime.sendMessage({ type: 'ping' })).resolves.toBeUndefined();
  });

  it('suppresses console errors built from browser transport Error objects', () => {
    installChromeRuntimeErrorGuard();

    const errorCalls: unknown[][] = [];
    const originalError = console.error;
    console.error = ((...args: unknown[]) => {
      errorCalls.push(args);
    }) as typeof console.error;

    console.error(new Error('Could not establish connection. Receiving end does not exist.'));
    console.error(new Error('The message port closed before a response was received.'));

    expect(errorCalls).toHaveLength(0);
    console.error = originalError;
  });

  it('suppresses browser window error events for noisy runtime failures', () => {
    installChromeRuntimeErrorGuard();

    const preventDefault = vi.fn();
    const stopImmediatePropagation = vi.fn();
    const event = new ErrorEvent('error', {
      error: new Error('Could not establish connection. Receiving end does not exist.'),
      message: 'Could not establish connection. Receiving end does not exist.',
    });

    Object.defineProperty(event, 'preventDefault', {
      value: preventDefault,
      configurable: true,
    });
    Object.defineProperty(event, 'stopImmediatePropagation', {
      value: stopImmediatePropagation,
      configurable: true,
    });

    window.dispatchEvent(event);

    expect(preventDefault).toHaveBeenCalled();
    expect(stopImmediatePropagation).toHaveBeenCalled();
  });
});
