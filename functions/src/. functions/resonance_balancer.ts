// functions/src/services/ResonanceBalancer.ts
import { getFirestore } from 'firebase-admin/firestore';
import { Registry } from '../../../src/mesh/registry'; // Ensure this is the Admin version of Registry
import { Ledger } from '../../../src/mesh/ledger';     // Ensure this is the Admin version of Ledger

const db = getFirestore();
const RESONANCE_THRESHOLD = 0.85;

export const ResonanceBalancer = {
  
  async balanceMesh(): Promise<void> {
    const activeNodes = await db.collection('nodes')
      .where('status', '==', 'active')
      .get();

    for (const doc of activeNodes.docs) {
      const nodeData = doc.data();
      const resonance = nodeData.resonanceIndex || 0;

      if (resonance > RESONANCE_THRESHOLD) {
        await this.dampenNode(doc.id, resonance);
      }
    }
  },

  async dampenNode(address: string, currentResonance: number): Promise<void> {
    console.warn(`[BALANCER] High jitter detected in ${address}: ${currentResonance}.`);

    // Using Admin SDK logic
    await Ledger.logEvent(address, {
      type: 'RESONANCE_SHIFT',
      payload: { 
        action: 'AUTO_DAMPEN', 
        previousIndex: currentResonance 
      }
    });

    await Registry.updateNodePulse(address, 0.5);
  }
};