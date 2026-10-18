export type PeerHandshakeStatus = 'PENDING' | 'READY' | 'CONNECTED' | 'DECLINED';
export type HandshakePhaseStatus = 'pending' | 'accepted' | 'declined' | 'connected';

export interface PeerConnectionDocument {
  id: string;
  initiatorId: string;
  peerId: string;
  participants: [string, string];
  status: PeerHandshakeStatus;
  mode: 'QR_HANDSHAKE';
  createdAt?: { seconds: number; nanoseconds: number } | number;
  updatedAt?: { seconds: number; nanoseconds: number } | number;
  acceptedBy?: string;
  connectedBy?: string;
  acceptedAt?: { seconds: number; nanoseconds: number } | number;
  connectedAt?: { seconds: number; nanoseconds: number } | number;
}

export interface HandshakeDocument {
  id: string;
  initiatorUid: string;
  targetUid: string;
  status: HandshakePhaseStatus;
  createdAt?: { seconds: number; nanoseconds: number } | number;
  updatedAt?: { seconds: number; nanoseconds: number } | number;
}

export interface ReferralRewardDocument {
  id: string;
  informerID: string;
  entityID: string;
  amount: number;
  createdAt?: { seconds: number; nanoseconds: number } | number;
}
