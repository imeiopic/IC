export interface BiometricUploadResult {
  ok: boolean;
  timedOut: boolean;
}

const isBrowserTransportError = (error: unknown): boolean => {
  if (!(error instanceof Error)) {
    return false;
  }

  return /Could not establish connection|message port closed before a response was received|Receiving end does not exist|Host is not supported|Host is not valid or supported|Host is not in insights whitelist|Host validation failed|Re-entrant handleLifecycle|FeatureLifecycle|sentence-player/i.test(error.message);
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
