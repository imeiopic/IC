import { defineStore } from 'pinia';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe
} from 'firebase/firestore';
import { auth, db } from '@/firebase';
import { type LedgerMutation } from '@/services/LedgerStreamService';

export type ConnectionState = 'DISCONNECTED' | 'AUTHENTICATING' | 'SYNCING' | 'ACTIVE' | 'ERROR';

export const MutationTypes = {
  BANK_CONNECTION_ESTABLISHED: 'BANK_CONNECTION_ESTABLISHED',
  ASSET_DEPOSIT_CONFIRMED: 'ASSET_DEPOSIT_CONFIRMED',
  THREAD_MIGRATION_INITIATED: 'THREAD_MIGRATION_INITIATED',
  FRACTURE_REPORTED: 'FRACTURE_REPORTED'
} as const;

export const useMeshStore = defineStore('mesh', {
  state: () => ({
    state: 'DISCONNECTED' as ConnectionState,
    nodeId: null as string | null,
    meshLatency: 0,
    activeThreads: 0,
    velocity: 1.1,
    fabric: new Array(16).fill(true) as boolean[],
    entitySUID: null as string | null,
    lastSyncedAt: null as string | null,
    isSyncing: false,
    telemetryListener: null as Unsubscribe | null,
    // Buffer for cross-thread observability
    externalThreadBuffer: [] as LedgerMutation[],
    // Listener registry for MeshLogViewer
    subscribers: [] as ((mutation: LedgerMutation) => void)[]
  }),

  actions: {
    async initiateHandshake(id: string) {
      this.state = 'AUTHENTICATING';
      try {
        this.nodeId = id;
        // Mocking handshake logic
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.state = 'ACTIVE';
      } catch (err) {
        this.state = 'ERROR';
        console.error('[MESH_HANDSHAKE_FRACTURE]', err);
      }
    },

    /**
     * APPLY_MUTATION: 
     * Central dispatcher for incoming ledger events.
     */
    applyMutation(mutation: LedgerMutation) {
      // Notify log viewers
      this.subscribers.forEach(sub => sub(mutation));

      switch (mutation.type) {
        case MutationTypes.BANK_CONNECTION_ESTABLISHED:
          this.state = 'ACTIVE';
          this.activeThreads = Math.max(this.activeThreads, 1);
          this.velocity = Math.min(this.velocity + 0.05, 2.5);
          console.log('[MESH_CORE] Banking secured');
          break;
        case MutationTypes.THREAD_MIGRATION_INITIATED:
          this.activeThreads = mutation.payload.targetThread;
          break;
        default:
          console.warn(`[MESH_CORE] Unhandled mutation: ${mutation.type}`);
      }
    },

    bufferExternalThread(threadId: number, mutation: LedgerMutation) {
      this.externalThreadBuffer.unshift({ ...mutation, targetThread: threadId });
      if (this.externalThreadBuffer.length > 50) this.externalThreadBuffer.pop();
    },

    syncMesh(data: boolean[]) {
      this.fabric = Array.from({ length: 16 }, (_, index) => Boolean(data[index]));
      void this.persistTelemetry();
    },

    assertVelocity() {
      this.velocity += 0.05;
      void this.persistTelemetry();
    },

    resetFabric() {
      this.fabric = new Array(16).fill(true);
      void this.persistTelemetry();
    },

    setEntity(entitySUID: string | null) {
      this.disposeTelemetryListener();
      this.entitySUID = entitySUID ?? auth.currentUser?.uid ?? null;
      if (!this.entitySUID) {
        this.lastSyncedAt = null;
        return;
      }
      void this.hydrateFromFirestore(this.entitySUID);
    },

    async hydrateFromFirestore(entitySUID?: string | null) {
      const targetEntity = entitySUID ?? this.entitySUID;
      if (!targetEntity) return;

      this.entitySUID = targetEntity;
      this.disposeTelemetryListener();
      this.isSyncing = true;

      const telemetryRef = doc(db, 'entities', targetEntity, 'telemetry', 'mesh');

      try {
        const snapshot = await getDoc(telemetryRef);
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (typeof data?.velocity === 'number') this.velocity = data.velocity;
          if (Array.isArray(data?.fabric)) {
            this.fabric = Array.from({ length: 16 }, (_, index) => Boolean(data.fabric[index]));
          }
          this.lastSyncedAt = data?.updatedAt?.toDate?.().toISOString() ?? null;
        }

        this.telemetryListener = onSnapshot(telemetryRef, (snapshot) => {
          if (!snapshot.exists()) return;

          const data = snapshot.data();
          if (typeof data?.velocity === 'number') this.velocity = data.velocity;
          if (Array.isArray(data?.fabric)) {
            this.fabric = Array.from({ length: 16 }, (_, index) => Boolean(data.fabric[index]));
          }
          this.lastSyncedAt = data?.updatedAt?.toDate?.().toISOString() ?? null;
        }, (error) => {
          console.error('[MESH_FIRESTORE_SYNC_ERROR]', error);
        });
      } catch (error) {
        console.error('[MESH_FIRESTORE_SYNC_ERROR]', error);
      } finally {
        this.isSyncing = false;
      }
    },

    async persistTelemetry(entitySUID?: string | null) {
      const targetEntity = entitySUID ?? this.entitySUID ?? auth.currentUser?.uid ?? null;
      if (!targetEntity) return;

      this.entitySUID = targetEntity;

      try {
        const telemetryRef = doc(db, 'entities', targetEntity, 'telemetry', 'mesh');
        await setDoc(telemetryRef, {
          velocity: this.velocity,
          fabric: this.fabric,
          updatedAt: serverTimestamp()
        }, { merge: true });

        this.lastSyncedAt = new Date().toISOString();
      } catch (error) {
        console.error('[MESH_FIRESTORE_PERSIST_ERROR]', error);
      }
    },

    disposeTelemetryListener() {
      if (this.telemetryListener) {
        this.telemetryListener();
        this.telemetryListener = null;
      }
    },

    subscribeToLedger(callback: (m: LedgerMutation) => void) {
      this.subscribers.push(callback);
    },

    unsubscribeFromLedger(callback: (m: LedgerMutation) => void) {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    },

    logEvent(type: string, payload: any) {
      console.info(`[MESH_LOG] ${type}:`, payload);
      // Optional: Send to logging service (e.g., Sentry/Datadog)
    }
  }
});