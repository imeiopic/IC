type ChromeRuntimeLike = {
  lastError?: { message?: string } | null;
  sendMessage?: (message: unknown, callback?: (response?: unknown) => void) => void;
  connect?: (...args: unknown[]) => unknown;
};

type ChromeTabApiLike = {
  sendMessage?: (message: unknown, callback?: (response?: unknown) => void) => void;
  connect?: (...args: unknown[]) => unknown;
};

type ChromeLike = {
  runtime?: ChromeRuntimeLike;
  tabs?: ChromeTabApiLike;
};

type RuntimeGuardConsole = typeof console & {
  __BROWSER_RUNTIME_GUARD_INSTALLED?: boolean;
};

export const BROWSER_ENVIRONMENT_NOISE_PATTERN = /Unchecked runtime\.lastError|message port closed before a response was received|Could not establish connection|Receiving end does not exist|Host is not supported|Host is not valid or supported|Host is not in insights whitelist|Host validation failed|Re-entrant handleLifecycle|FeatureLifecycle|sentence-player|service worker navigation preload request was cancelled|preloadResponse|App Check is disabled because VITE_APP_CHECK_SITE_KEY is unset or stale|VITE_APP_CHECK_SITE_KEY is unset or stale/i;

function getErrorMessage(error: unknown): string | undefined {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === 'object') {
    if ('message' in error && typeof (error as { message?: unknown }).message === 'string') {
      return (error as { message: string }).message;
    }

    if ('cause' in error && error.cause && typeof error.cause === 'object') {
      const nestedMessage = getErrorMessage((error as { cause?: unknown }).cause);
      if (nestedMessage) {
        return nestedMessage;
      }
    }
  }

  return undefined;
}

export function isSuppressedBrowserRuntimeError(error: unknown): boolean {
  const message = getErrorMessage(error);
  return typeof message === 'string' && isSuppressedRuntimeWarning(message);
}

function isSuppressedRuntimeWarning(message: unknown): boolean {
  if (typeof message !== 'string') {
    return false;
  }

  return BROWSER_ENVIRONMENT_NOISE_PATTERN.test(message);
}

function getRuntimeLastError(): { message?: string } | null {
  const chrome = (globalThis as typeof globalThis & { chrome?: ChromeLike }).chrome;
  const browser = (globalThis as typeof globalThis & { browser?: ChromeLike }).browser;
  const runtime = chrome?.runtime ?? browser?.runtime;
  return runtime?.lastError ?? null;
}

function wrapMessageMethod<T extends object>(target: T, methodName: keyof T, runtimeTarget?: ChromeRuntimeLike): void {
  const targetMethod = target[methodName];
  if (typeof targetMethod !== 'function') {
    return;
  }

  const originalMethod = targetMethod.bind(target);

  (target as Record<string, unknown>)[methodName] = ((...args: unknown[]) => {
    const callback = typeof args[args.length - 1] === 'function' ? args[args.length - 1] as (response?: unknown) => void : undefined;

    if (typeof callback !== 'function') {
      const maybePromise = originalMethod(...args);
      if (maybePromise && typeof (maybePromise as Promise<unknown>).catch === 'function') {
        return (maybePromise as Promise<unknown>).catch((error: unknown) => {
          const message = getErrorMessage(error) ?? String(error);
          if (BROWSER_ENVIRONMENT_NOISE_PATTERN.test(message)) {
            return undefined;
          }
          throw error;
        });
      }
      return maybePromise;
    }

    const wrappedCallback = (response?: unknown) => {
      const lastError = runtimeTarget?.lastError ?? getRuntimeLastError();
      if (lastError?.message) {
        if (isSuppressedRuntimeWarning(lastError.message)) {
          return callback(undefined);
        }
      }

      callback(response);
    };

    args[args.length - 1] = wrappedCallback;
    return originalMethod(...args);
  }) as typeof targetMethod;
}

export function installChromeRuntimeErrorGuard(): void {
  const chrome = (globalThis as typeof globalThis & { chrome?: ChromeLike }).chrome;
  const browser = (globalThis as typeof globalThis & { browser?: ChromeLike }).browser;
  const runtime = chrome?.runtime ?? browser?.runtime;
  const tabs = chrome?.tabs ?? browser?.tabs;

  const runtimeWithState = runtime as ChromeRuntimeLike & { __GUARD_PATCHED?: boolean } | undefined;
  const tabsWithState = tabs as ChromeTabApiLike & { __GUARD_PATCHED?: boolean } | undefined;

  if (runtimeWithState?.__GUARD_PATCHED && tabsWithState?.__GUARD_PATCHED) {
    return;
  }

  if (!runtime && !tabs) {
    return;
  }

  if (runtime && typeof runtime.sendMessage === 'function') {
    wrapMessageMethod(runtime, 'sendMessage', runtime);
  }

  if (tabs && typeof tabs.sendMessage === 'function') {
    wrapMessageMethod(tabs, 'sendMessage', runtime);
  }

  if (runtime && typeof runtime.connect === 'function') {
    const originalConnect = runtime.connect.bind(runtime);
    runtime.connect = ((...args: unknown[]) => {
      const port = originalConnect(...args) as { postMessage?: (message: unknown) => void } | undefined;
      if (port && typeof port.postMessage === 'function') {
        const originalPostMessage = port.postMessage.bind(port);
        port.postMessage = ((message: unknown) => {
          const lastError = getRuntimeLastError();
          if (lastError?.message && isSuppressedRuntimeWarning(lastError.message)) {
            return;
          }
          return originalPostMessage(message);
        }) as typeof port.postMessage;
      }
      return port;
    }) as typeof runtime.connect;
  }

  if (runtime) {
    (runtime as ChromeRuntimeLike & { __GUARD_PATCHED?: boolean }).__GUARD_PATCHED = true;
  }

  if (tabs) {
    (tabs as ChromeTabApiLike & { __GUARD_PATCHED?: boolean }).__GUARD_PATCHED = true;
  }

  const consoleWithState = console as RuntimeGuardConsole;
  if (consoleWithState.__BROWSER_RUNTIME_GUARD_INSTALLED) {
    return;
  }

  const suppressBrowserEvent = (event: Event | PromiseRejectionEvent): void => {
    const error = event instanceof ErrorEvent ? event.error : (event as PromiseRejectionEvent).reason;
    if (!isSuppressedBrowserRuntimeError(error)) {
      return;
    }

    event.preventDefault();
    if (typeof (event as Event & { stopImmediatePropagation?: () => void }).stopImmediatePropagation === 'function') {
      (event as Event & { stopImmediatePropagation?: () => void }).stopImmediatePropagation?.();
    }
  };

  const eventTarget = typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : undefined;
  if (!eventTarget || typeof eventTarget.addEventListener !== 'function') {
    return;
  }

  eventTarget.addEventListener('error', suppressBrowserEvent, { capture: true });
  eventTarget.addEventListener('unhandledrejection', suppressBrowserEvent, { capture: true });

  let activeWarn = console.warn.bind(console);
  let activeError = console.error.bind(console);

  const guardedWarn = ((...args: unknown[]) => {
    if (args.some((arg) => isSuppressedBrowserRuntimeError(arg))) {
      return;
    }
    return activeWarn(...args);
  }) as typeof console.warn;

  const guardedError = ((...args: unknown[]) => {
    if (args.some((arg) => isSuppressedBrowserRuntimeError(arg))) {
      return;
    }
    return activeError(...args);
  }) as typeof console.error;

  try {
    Object.defineProperty(console, 'warn', {
      configurable: true,
      enumerable: true,
      get: () => guardedWarn,
      set: (nextValue: unknown) => {
        activeWarn = typeof nextValue === 'function' ? nextValue.bind(console) : console.warn.bind(console);
      },
    });

    Object.defineProperty(console, 'error', {
      configurable: true,
      enumerable: true,
      get: () => guardedError,
      set: (nextValue: unknown) => {
        activeError = typeof nextValue === 'function' ? nextValue.bind(console) : console.error.bind(console);
      },
    });
  } catch {
    console.warn = guardedWarn;
    console.error = guardedError;
  }

  consoleWithState.__BROWSER_RUNTIME_GUARD_INSTALLED = true;
}
