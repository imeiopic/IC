import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useGlobalMandates } from '@/utils/mandate';

export interface DICAnchorResult {
  status: 'SYMMETRIC' | 'PENDING' | 'ERROR';
  nodeId: string;
  fee: number;
  threadId: number;
  message: string;
}

export const anchorToMesh = async (anchorType = 'ECONOMIC_TYPE_SOLE'): Promise<DICAnchorResult> => {
  const { calculateAccessFee } = useGlobalMandates();
  const fee = calculateAccessFee('IDEAL_NODE');
  const nodeId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `node-${Date.now()}`;

  try {
    const threadId = 1 + Math.floor(Math.random() * 16);

    await addDoc(collection(db, 'mesh_registry'), {
      nodeId,
      anchorType,
      connectionStatus: 'ACTIVE',
      meshAlignmentTimestamp: Date.now(),
      allocatedThreadId: threadId,
      networkCommitmentFee: fee,
      createdAt: serverTimestamp(),
    });

    return {
      status: 'SYMMETRIC',
      nodeId,
      fee,
      threadId,
      message: 'Node anchored to mesh successfully.',
    };
  } catch (error) {
    console.error('DIC mesh anchoring failed:', error);
    return {
      status: 'ERROR',
      nodeId,
      fee,
      threadId: 0,
      message: error instanceof Error ? error.message : 'Unknown mesh anchoring error.',
    };
  }
};
