import { 
  getFirestore, 
  doc, 
  getDoc, 
  updateDoc, 
  setDoc, 
  Timestamp,
  type Firestore 
} from 'firebase/firestore';

// Ensure your Firebase app is initialized in your main entry point (main.ts/App.vue)
// getFirestore() will automatically hook into that initialized instance.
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
 * Registry Service: Centralizes node state management.
 * Uses Firebase Client SDK modular pattern for high-performance bundling.
 */
export const Registry = {
  
  /**
   * Fetch an active node by its address.
   */
  async getActiveNode(address: string): Promise<NodeRegistryEntry | null> {
    const nodeRef = doc(db, REGISTRY_COLLECTION, address.toLowerCase());
    const nodeSnap = await getDoc(nodeRef);
    
    return nodeSnap.exists() ? (nodeSnap.data() as NodeRegistryEntry) : null;
  },

  /**
   * Update a node's heartbeat/resonance pulse.
   */
  async updateNodePulse(address: string, resonanceIndex: number): Promise<void> {
    const nodeRef = doc(db, REGISTRY_COLLECTION, address.toLowerCase());
    await updateDoc(nodeRef, {
      resonanceIndex,
      lastSeen: Timestamp.now()
    });
  },

  /**
   * Atomic transition: Grounding a node.
   * Merges metadata while setting active status and timestamps.
   */
  async groundNode(address: string, metadata: Partial<NodeRegistryEntry>): Promise<void> {
    const nodeRef = doc(db, REGISTRY_COLLECTION, address.toLowerCase());
    await setDoc(nodeRef, {
      ...metadata,
      status: 'active',
      groundedAt: Timestamp.now(),
      lastSeen: Timestamp.now()
    }, { merge: true });
  },

  /**
   * Security check: Verify if a node is currently active.
   */
  async isNodeAuthorized(address: string): Promise<boolean> {
    const node = await this.getActiveNode(address);
    return node?.status === 'active';
  }
};