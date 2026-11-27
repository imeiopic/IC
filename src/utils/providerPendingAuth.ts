export type AuthProviderType = 'google' | 'apple'

export type PendingProviderAuth = {
  provider: AuthProviderType
  status: 'pending_biometric_verification'
  uid: string | null
  email: string | null
  displayName: string | null
  createdAt: number
}

export const PENDING_PROVIDER_AUTH_KEY = 'pending-provider-biometric-auth'

export const getProviderLabel = (provider: AuthProviderType) => {
  switch (provider) {
    case 'apple':
      return 'Apple'
    case 'google':
    default:
      return 'Google'
  }
}

export const readPendingProviderAuth = (): PendingProviderAuth | null => {
  if (typeof window === 'undefined') {
    return null
  }

  const rawValue = window.sessionStorage.getItem(PENDING_PROVIDER_AUTH_KEY)
  if (!rawValue) {
    return null
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<PendingProviderAuth>
    if (!parsed?.provider || (parsed.provider !== 'google' && parsed.provider !== 'apple')) {
      window.sessionStorage.removeItem(PENDING_PROVIDER_AUTH_KEY)
      return null
    }
    return {
      provider: parsed.provider as AuthProviderType,
      status: 'pending_biometric_verification',
      uid: parsed.uid ?? null,
      email: parsed.email ?? null,
      displayName: parsed.displayName ?? null,
      createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : Date.now(),
    }
  } catch {
    window.sessionStorage.removeItem(PENDING_PROVIDER_AUTH_KEY)
    return null
  }
}

export const storePendingProviderAuth = (
  provider: AuthProviderType,
  user?: { uid?: string | null; email?: string | null; displayName?: string | null } | null,
) => {
  if (typeof window === 'undefined') {
    return
  }

  const pendingAuth: PendingProviderAuth = {
    provider,
    status: 'pending_biometric_verification',
    uid: user?.uid ?? null,
    email: user?.email ?? null,
    displayName: user?.displayName ?? null,
    createdAt: Date.now(),
  }

  window.sessionStorage.setItem(PENDING_PROVIDER_AUTH_KEY, JSON.stringify(pendingAuth))
}

export const clearPendingProviderAuth = () => {
  if (typeof window === 'undefined') {
    return
  }

  window.sessionStorage.removeItem(PENDING_PROVIDER_AUTH_KEY)
}
