import { db } from '../firebase';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';

export interface EntityIdentityLocation {
  city: string;
  region: string;
  lat: number;
  lng: number;
  locality: string;
}

export interface EntityIdentityGroundingContext {
  connectionPulse?: {
    bluetooth?: {
      supported?: boolean;
      available?: boolean;
      status?: string;
    };
    wifi?: {
      supported?: boolean;
      networkType?: string;
      local?: boolean;
      downlink?: number;
      status?: string;
    };
  };
  selfGroundingPurchased?: boolean;
}

export interface EntityIdentityProfilePayload {
  fullName: string;
  biometricVerified: boolean;
  location?: EntityIdentityLocation;
  biometricImagePath?: string;
  status?: string;
  groundingContext?: EntityIdentityGroundingContext;
}

export const persistEntityIdentityProfile = async (
  entityId: string,
  payload: EntityIdentityProfilePayload
) => {
  const profileRef = doc(db, 'entities', entityId, 'profile', 'main');
  const userProfileRef = doc(db, 'users', entityId, 'profile', 'main');
  const userRef = doc(db, 'users', entityId);

  const identityPayload = {
    fullName: payload.fullName,
    biometricVerified: payload.biometricVerified,
    status: payload.status ?? 'Grounded_Node',
    lastSighting: serverTimestamp(),
    identityProfileVersion: 2,
    location: payload.location ?? null,
    biometricImagePath: payload.biometricImagePath ?? null,
    groundingContext: payload.groundingContext ?? null,
    groundedAt: serverTimestamp(),
  };

  const profileSummary = {
    onboarded: true,
    displayName: payload.fullName,
    identityProfileVersion: 2,
    lastSighting: serverTimestamp(),
  };

  await setDoc(profileRef, identityPayload, { merge: true });
  await setDoc(userProfileRef, profileSummary, { merge: true });
  await updateDoc(userRef, {
    fullName: payload.fullName,
    biometricVerified: payload.biometricVerified,
    lastSighting: serverTimestamp(),
    status: payload.status ?? 'Grounded_Node',
  });
};
