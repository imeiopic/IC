import { 
  getFirestore, 
  doc, 
  getDoc, 
  updateDoc, 
  setDoc, 
  Timestamp,
  type Firestore 
} from 'firebase/firestore';

// Note: Ensure your app initialization happens elsewhere 
// and that this module imports the initialized db.
const db: Firestore = getFirestore();
const REGISTRY_COLLECTION = 'nodes';

export interface NodeRegistryEntry {
  address: string;
  status: 'pending_verification' | 'active' | 'suspended';
  lastSeen: Timestamp;
  groundedAt?: Timestamp;
  resonanceIndex?: number;
}

/**
 * Registry Service: Centralizes node state management
 * Utilizes Firebase Client SDK v9+ modular syntax for tree-shaking
 */
export const Ledger = {
  
  async getActiveNode(address: string): Promise<NodeRegistryEntry | null> {
    const nodeRef = doc(db, REGISTRY_COLLECTION, address.toLowerCase());
    const nodeSnap = await getDoc(nodeRef);
    
    return nodeSnap.exists() ? (nodeSnap.data() as NodeRegistryEntry) : null;
  },

  async updateNodePulse(address: string, resonanceIndex: number): Promise<void> {
    const nodeRef = doc(db, REGISTRY_COLLECTION, address.toLowerCase());
    await updateDoc(nodeRef, {
      resonanceIndex,
      lastSeen: Timestamp.now()
    });
  },

  async groundNode(address: string, metadata: Partial<NodeRegistryEntry>): Promise<void> {
    const nodeRef = doc(db, REGISTRY_COLLECTION, address.toLowerCase());
    await setDoc(nodeRef, {
      ...metadata,
      status: 'active',
      groundedAt: Timestamp.now(),
      lastSeen: Timestamp.now()
    }, { merge: true });
  },

  async logEvent(address: string, payload: Record<string, unknown>): Promise<void> {
    const nodeRef = doc(db, REGISTRY_COLLECTION, address.toLowerCase());
    await setDoc(nodeRef, {
      lastEvent: {
        ...payload,
        timestamp: Timestamp.now()
      }
    }, { merge: true });
  },

  async isNodeAuthorized(address: string): Promise<boolean> {
    const node = await this.getActiveNode(address);
    return node?.status === 'active';
  }
};