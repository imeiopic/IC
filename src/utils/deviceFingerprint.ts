export interface DeviceFingerprintMetadata {
  userAgent: string;
  language: string;
  platform: string;
  timezone: string;
  vendor: string;
  screen: string;
}

export interface DeviceFingerprint {
  deviceId: string;
  label: string;
  fingerprintHash: string;
  metadata: DeviceFingerprintMetadata;
}

const DEVICE_STORAGE_KEY = 'iopic-device-installation-id';

const safeNavigatorValue = <T>(reader: () => T, fallback: T): T => {
  try {
    return reader();
  } catch {
    return fallback;
  }
};

const getOrCreateInstallationId = () => {
  if (typeof window === 'undefined') {
    return 'server-device';
  }

  const existing = window.localStorage.getItem(DEVICE_STORAGE_KEY);
  if (existing) {
    return existing;
  }

  const generated = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `device-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  window.localStorage.setItem(DEVICE_STORAGE_KEY, generated);
  return generated;
};

const toHex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer))
  .map((value) => value.toString(16).padStart(2, '0'))
  .join('');

const sha256 = async (value: string) => {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    return value;
  }

  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return toHex(digest);
};

export const describeCurrentDevice = async (): Promise<DeviceFingerprint> => {
  const deviceId = getOrCreateInstallationId();
  const metadata: DeviceFingerprintMetadata = {
    userAgent: safeNavigatorValue(() => navigator.userAgent, 'unknown'),
    language: safeNavigatorValue(() => navigator.language, 'unknown'),
    platform: safeNavigatorValue(() => navigator.platform, 'unknown'),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown',
    vendor: safeNavigatorValue(() => navigator.vendor, 'unknown'),
    screen: typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : 'unknown',
  };

  const label = [metadata.platform, metadata.vendor]
    .filter((item) => item && item !== 'unknown')
    .join(' ')
    .trim() || 'Browser device';
  const fingerprintSource = JSON.stringify({ deviceId, metadata });

  return {
    deviceId,
    label,
    fingerprintHash: await sha256(fingerprintSource),
    metadata,
  };
};