const MY_WORLD_SESSION_KEY = 'iopic_myworld_access';
const MY_WORLD_ACCESS_TTL_MS = 5 * 60 * 1000;
const MY_WORLD_COMPLETION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SIGNAL_LOSS_EXTENSION_MS = 2 * 60 * 1000;

export type MyWorldAccessRecord = {
  grantedAt: number;
  expiresAt: number;
  lastSignalAt: number;
};

const getStorage = (): Storage | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const stores: Array<Storage | null> = [window.localStorage, window.sessionStorage];
  return stores.find((store) => !!store) ?? null;
};

const readStorageRecord = (storage: Storage): MyWorldAccessRecord | null => {
  const raw = storage.getItem(MY_WORLD_SESSION_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<MyWorldAccessRecord>;
    if (!parsed.grantedAt || !parsed.expiresAt || !parsed.lastSignalAt) {
      storage.removeItem(MY_WORLD_SESSION_KEY);
      return null;
    }
    return {
      grantedAt: Number(parsed.grantedAt),
      expiresAt: Number(parsed.expiresAt),
      lastSignalAt: Number(parsed.lastSignalAt),
    };
  } catch {
    storage.removeItem(MY_WORLD_SESSION_KEY);
    return null;
  }
};

const readMyWorldAccessRecord = (): MyWorldAccessRecord | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const stores = [window.localStorage, window.sessionStorage];
  for (const store of stores) {
    const record = store ? readStorageRecord(store) : null;
    if (record) {
      return record;
    }
  }

  return null;
};

export const clearMyWorldAccess = () => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(MY_WORLD_SESSION_KEY);
  window.sessionStorage.removeItem(MY_WORLD_SESSION_KEY);
};

export const hasActiveMyWorldAccess = (now = Date.now()) => {
  const record = readMyWorldAccessRecord();
  if (!record) {
    return false;
  }

  const signalWasLost = typeof navigator !== 'undefined' && !navigator.onLine;
  const effectiveExpiry = signalWasLost
    ? record.expiresAt + SIGNAL_LOSS_EXTENSION_MS
    : record.expiresAt;

  if (now >= effectiveExpiry) {
    clearMyWorldAccess();
    return false;
  }

  return true;
};

export const grantMyWorldAccess = (ttlMs = MY_WORLD_ACCESS_TTL_MS) => {
  const storage = getStorage();
  if (typeof window === 'undefined' || !storage) {
    return false;
  }

  const now = Date.now();
  const record: MyWorldAccessRecord = {
    grantedAt: now,
    expiresAt: now + ttlMs,
    lastSignalAt: now,
  };

  window.localStorage.setItem(MY_WORLD_SESSION_KEY, JSON.stringify(record));
  window.sessionStorage.setItem(MY_WORLD_SESSION_KEY, JSON.stringify(record));
  return true;
};

export const completeMyWorldSetup = (ttlMs = MY_WORLD_COMPLETION_TTL_MS) => {
  return grantMyWorldAccess(ttlMs);
};

export const extendMyWorldAccessForSignalLoss = (now = Date.now()) => {
  const record = readMyWorldAccessRecord();
  if (!record) {
    return false;
  }

  const updated: MyWorldAccessRecord = {
    ...record,
    expiresAt: now + SIGNAL_LOSS_EXTENSION_MS,
    lastSignalAt: now,
  };

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(MY_WORLD_SESSION_KEY, JSON.stringify(updated));
    window.sessionStorage.setItem(MY_WORLD_SESSION_KEY, JSON.stringify(updated));
  }
  return true;
};
