import { onAuthStateChanged, type Auth } from 'firebase/auth';

type AuthStateChanged = typeof onAuthStateChanged;

export const resolveOnboardingUserId = async (
  authInstance: Auth,
  fallbackUserId?: string | null,
  timeoutMs = 1500,
  authStateChangedImpl: AuthStateChanged = onAuthStateChanged,
): Promise<string | null> => {
  const immediateUserId = fallbackUserId ?? authInstance.currentUser?.uid ?? null;
  if (immediateUserId) {
    return immediateUserId;
  }

  return await new Promise<string | null>((resolve) => {
    let settled = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let unsubscribe: (() => void) | undefined;

    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (unsubscribe) {
        unsubscribe();
      }
      resolve(value);
    };

    unsubscribe = authStateChangedImpl(authInstance, (user) => {
      if (user?.uid) {
        finish(user.uid);
        return;
      }
      if (!user) {
        finish(null);
      }
    });

    timeoutId = setTimeout(() => finish(null), timeoutMs);
  });
};
