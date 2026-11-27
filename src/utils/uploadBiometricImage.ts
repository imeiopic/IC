export interface BiometricUploadResult {
  ok: boolean;
  timedOut: boolean;
}

const getErrorMessage = (error: unknown): string | undefined => {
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
};

const isBrowserTransportError = (error: unknown): boolean => {
  const message = getErrorMessage(error);
  return typeof message === 'string' && /Could not establish connection|message port closed before a response was received|Receiving end does not exist|Host is not supported|Host is not valid or supported|Host is not in insights whitelist|Host validation failed|Re-entrant handleLifecycle|FeatureLifecycle|sentence-player|service worker navigation preload request was cancelled|preloadResponse|App Check is disabled because VITE_APP_CHECK_SITE_KEY is unset or stale|VITE_APP_CHECK_SITE_KEY is unset or stale/i.test(message);
};

export const uploadBiometricImageWithTimeout = async (
  upload: () => Promise<unknown>,
  timeoutMs = 3000,
): Promise<BiometricUploadResult> => {
  const uploadPromise = upload();
  uploadPromise.catch(() => undefined);

  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    await Promise.race([
      uploadPromise,
      new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('UPLOAD_TIMEOUT')), timeoutMs);
      }),
    ]);
    return { ok: true, timedOut: false };
  } catch (error) {
    if (error instanceof Error && error.message === 'UPLOAD_TIMEOUT') {
      return { ok: false, timedOut: true };
    }

    if (isBrowserTransportError(error)) {
      return { ok: false, timedOut: false };
    }

    return { ok: false, timedOut: false };
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
};
