import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from '@/firebase';

export type PeerHandshakeStatus = 'PENDING' | 'READY' | 'CONNECTED' | 'DECLINED';

export const buildPeerConnectionId = (firstId: string, secondId: string) => {
  return [firstId, secondId].filter(Boolean).sort().join('_');
};

export const buildPeerHandshakeUrl = (peerId: string, baseUrl = window.location.origin) => {
  const url = new URL(`${baseUrl}/peer-scan`);
  url.searchParams.set('peerId', peerId);
  url.searchParams.set('ts', String(Date.now()));
  return url.toString();
};

export const extractPeerIdFromUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.searchParams.get('peerId');
  } catch {
    return null;
  }
};

export const persistPeerConnection = async (
  peerId: string,
  initiatorId: string,
  status: PeerHandshakeStatus = 'PENDING',
  extra: Record<string, any> = {}
) => {
  const connectionId = buildPeerConnectionId(initiatorId, peerId);
  const connectionRef = doc(db, 'peerConnections', connectionId);
  const payload = {
    id: connectionId,
    initiatorId,
    peerId,
    participants: [...new Set([initiatorId, peerId])].sort(),
    status,
    mode: 'QR_HANDSHAKE',
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    ...extra,
  };

  await setDoc(connectionRef, payload, { merge: true });
  return connectionId;
};

export const acceptPeerHandshake = async (peerId: string, currentUserId: string) => {
  return persistPeerConnection(peerId, currentUserId, 'READY', {
    acceptedBy: currentUserId,
    acceptedAt: serverTimestamp(),
  });
};

export const connectPeerHandshake = async (peerId: string, currentUserId: string) => {
  return persistPeerConnection(peerId, currentUserId, 'CONNECTED', {
    connectedBy: currentUserId,
    connectedAt: serverTimestamp(),
  });
};

export const subscribeToPeerConnections = (userId: string, callback: (items: any[]) => void) => {
  const q = query(collection(db, 'peerConnections'), where('participants', 'array-contains', userId));

  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
    callback(items);
  });
};
