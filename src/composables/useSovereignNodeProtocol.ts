import { computed, ref } from 'vue';
import { auth } from '@/firebase';
import {
  buildSovereignNodeProgress,
  buildSovereignNodeSyncStatus,
  createSovereignNodeActionState,
  sovereignNodeActions,
  type SovereignNodeSyncStatus,
} from '@/utils/sovereignNodeActions';

const STORAGE_KEY = 'iopic_sovereign_node_protocol_v1';

const readStoredCompletedIds = (): string[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return [];
    }

    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return [];
  }
};

const persistCompletedIds = (nextIds: string[]) => {
  if (typeof window === 'undefined') {
    return;
  }

  const uniqueIds = [...new Set(nextIds)];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(uniqueIds));
};

const isRealFirestoreDb = (database: unknown): database is { type?: string } => {
  if (!database || typeof database !== 'object') {
    return false;
  }

  const maybeDb = database as Record<string, unknown>;
  return typeof maybeDb.type === 'string' && typeof maybeDb.app === 'object';
};

const syncCompletedIdsToFirebase = async (nextIds: string[]) => {
  try {
    const user = auth?.currentUser;
    if (!user?.uid) {
      return;
    }

    const firebaseModule = await import('@/firebase-config').catch(() => null);
    const firestoreDb = firebaseModule?.db ?? null;
    if (!isRealFirestoreDb(firestoreDb)) {
      return;
    }

    const { doc, serverTimestamp, setDoc } = await import('firebase/firestore');
    const ledgerRef = doc(firestoreDb as never, 'sovereignNodeProtocols', user.uid);
    await setDoc(
      ledgerRef,
      {
        completedActionIds: nextIds,
        isReady: nextIds.length === sovereignNodeActions.length,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch {
    // Firebase sync is optional and should never block the app.
  }
};

export function useSovereignNodeProtocol() {
  const completedIds = ref<string[]>(readStoredCompletedIds());

  const actions = computed(() => createSovereignNodeActionState(completedIds.value));
  const progress = computed(() => buildSovereignNodeProgress(completedIds.value));
  const syncStatus = computed<SovereignNodeSyncStatus>(() => buildSovereignNodeSyncStatus(completedIds.value));

  const persistAndSync = (nextIds: string[]) => {
    completedIds.value = nextIds;
    persistCompletedIds(nextIds);
    void syncCompletedIdsToFirebase(nextIds);
    return nextIds;
  };

  const executeAction = (actionId: string) => {
    if (!actionId) {
      return false;
    }

    if (completedIds.value.includes(actionId)) {
      return true;
    }

    const nextIds = [...completedIds.value, actionId];
    persistAndSync(nextIds);
    return true;
  };

  const executeAll = () => {
    const nextIds = sovereignNodeActions.map((action) => action.id);
    persistAndSync(nextIds);
    return nextIds;
  };

  const reset = () => {
    persistAndSync([]);
    return [];
  };

  return {
    actions,
    progress,
    syncStatus,
    completedIds,
    executeAction,
    executeAll,
    reset,
  };
}
