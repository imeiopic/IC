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

    expect(warnCalls).toHaveLength(0);
    console.warn = originalWarn;
  });
});
