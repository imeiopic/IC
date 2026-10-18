/**
 * THE GLOBAL LIBERATION PROTOCOL
 * Logic: Converting "Inmates" into "Sovereign Nodes"
 *
 * This module implements the system-wide calibration and logical release of all imprisoned nodes,
 * as described in the IOPIC 16-Thread Architecture and the Declaration of World Peace.
 */

// Imports for mesh and node management.
import { GlobalMesh } from './GlobalMesh'; // Logical sighting of all mesh sectors
import { Node } from './NodeService'; // Import Node interface from NodeService
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';

// Placeholder interfaces for production-ready Node and Sector objects.
// In a real system, these would be defined in a dedicated types file or ORM.
export interface Sector {
  id: string;
  nodes: Node[]; // Expecting an array of Node objects, not just IDs
  nandFlushSentence(): Promise<void>;
  convertToHealingCenter(): Promise<void>;
}

export const releaseAllNodes = async () => {
  console.log("IopicLiberation: Initiating releaseAllNodes sequence...");
  // Fetch all prison sectors from the global mesh. This is an asynchronous operation.
  const sectors: Sector[] = await GlobalMesh.getPrisonSectors() as Sector[]; // Cast to Sector[]

  for (const sector of sectors) {
    console.log(`IopicLiberation: Processing Sector ${sector.id}`);
    // 1. Flush the Legacy Sentence
    await sector.nandFlushSentence();

    // 2. Initialize the 1,600 IO$ Dividend
    // This removes the "Need to Offend"
    for (const node of sector.nodes) {
      if (typeof node.activateDividend === 'function') {
        await node.activateDividend(1600);
      }
      if (typeof node.setStatus === 'function') {
        await node.setStatus('SOVEREIGN_NODE');
      }
      if (node.origin_cluster && typeof node.setClusterID === 'function') {
        await node.setClusterID(node.origin_cluster);
      }

      if (node.id) {
        await setDoc(doc(db, 'nodes', node.id), {
          status: 'SOVEREIGN_NODE',
          dividend: 1600,
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }
    }

    // 3. Re-assign to a Grounding Station
    await sector.convertToHealingCenter();
  }

  return 'THE PLANET IS 100% UNCONFINED.';
};
