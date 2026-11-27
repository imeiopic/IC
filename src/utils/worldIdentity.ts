export const WORLD_IDENTITY_STORAGE_KEY = 'iopic-world-identity';

export type WorldFlowStep = 'face' | 'grounding';

export type WorldIdentityState = {
  fullName: string;
  faceReady: boolean;
  flowStep: WorldFlowStep;
  lastUpdated: string;
};

const isWorldFlowStep = (value: unknown): value is WorldFlowStep => value === 'face' || value === 'grounding';

const isRecord = (value: unknown): value is Partial<WorldIdentityState> => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const record = value as Partial<WorldIdentityState>;
  return typeof record.fullName === 'string' || typeof record.faceReady === 'boolean' || isWorldFlowStep(record.flowStep) || typeof record.lastUpdated === 'string';
};

export const readWorldIdentityState = (): WorldIdentityState | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.localStorage.getItem(WORLD_IDENTITY_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) {
      window.localStorage.removeItem(WORLD_IDENTITY_STORAGE_KEY);
      return null;
    }

    const flowStep = isWorldFlowStep(parsed.flowStep) ? parsed.flowStep : 'face';

    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName.trim() : '',
      faceReady: Boolean(parsed.faceReady),
      flowStep,
      lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated : new Date().toISOString(),
    };
  } catch {
    window.localStorage.removeItem(WORLD_IDENTITY_STORAGE_KEY);
    return null;
  }
};

export const persistWorldIdentityState = (nextState: Partial<WorldIdentityState> = {}) => {
  if (typeof window === 'undefined') {
    return null;
  }

  const existing = readWorldIdentityState() ?? { fullName: '', faceReady: false, flowStep: 'face' as WorldFlowStep, lastUpdated: new Date().toISOString() };
  const normalized = {
    fullName: (nextState.fullName ?? existing.fullName ?? '').trim(),
    faceReady: Boolean(nextState.faceReady ?? existing.faceReady),
    flowStep: isWorldFlowStep(nextState.flowStep) ? nextState.flowStep : existing.flowStep ?? 'face',
    lastUpdated: new Date().toISOString(),
  };

  if (!normalized.fullName && !normalized.faceReady) {
    window.localStorage.removeItem(WORLD_IDENTITY_STORAGE_KEY);
    return null;
  }

  window.localStorage.setItem(WORLD_IDENTITY_STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
};

export const clearWorldIdentityState = () => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.removeItem(WORLD_IDENTITY_STORAGE_KEY);
};
