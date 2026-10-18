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

function isSuppressedRuntimeWarning(message: unknown): boolean {
  if (typeof message !== 'string') {
    return false;
  }

  return /Unchecked runtime\.lastError|message port closed before a response was received|Could not establish connection|Receiving end does not exist|Host is not supported|Host is not valid or supported|Host is not in insights whitelist|Host validation failed|Re-entrant handleLifecycle|FeatureLifecycle|sentence-player/i.test(message);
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
          const message = error instanceof Error ? error.message : String(error);
          if (/Could not establish connection|message port closed before a response was received|Receiving end does not exist|Host is not supported|Host is not valid or supported|Host is not in insights whitelist|Host validation failed|Re-entrant handleLifecycle|FeatureLifecycle|sentence-player/i.test(message)) {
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

  let activeWarn = console.warn.bind(console);
  let activeError = console.error.bind(console);

  const guardedWarn = ((...args: unknown[]) => {
    if (args.some(isSuppressedRuntimeWarning)) {
      return;
    }
    return activeWarn(...args);
  }) as typeof console.warn;

  const guardedError = ((...args: unknown[]) => {
    if (args.some(isSuppressedRuntimeWarning)) {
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
