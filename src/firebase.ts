import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged as firebaseOnAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions, httpsCallable as firebaseHttpsCallable } from 'firebase/functions';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export const functions = getFunctions(app);
export const appCheck = null;

export default app;

export function initializeFirebaseAppCheck() {
  return null;
}

export const httpsCallable = <T = unknown, R = unknown>(
  callFunctions: typeof functions = functions,
  name?: string
) => {
  if (!name) {
    return async (payload?: T) => ({ data: (payload ?? null) as R });
  }

  const callable = firebaseHttpsCallable(callFunctions, name);
  return async (payload?: T) => {
    const result = await callable(payload ?? null);
    return result.data as R;
  };
};

export const biometricEnrollCallable = httpsCallable(functions, 'biometricEnroll');
export const biometricVerifyCallable = httpsCallable(functions, 'biometricVerify');
export const biometricLookupCallable = httpsCallable(functions, 'biometricLookup');
export const biometricRegisterCallable = httpsCallable(functions, 'biometricRegister');
export const registerUserDeviceCallable = httpsCallable(functions, 'registerUserDevice');
export const listUserDevicesCallable = httpsCallable(functions, 'listUserDevices');
export const updateUserDeviceStatusCallable = httpsCallable(functions, 'updateUserDeviceStatus');
export const transferIOBankFundsCallable = httpsCallable(functions, 'transferIOBankFunds');
export const send2faCallable = httpsCallable(functions, 'send2fa');
export const verify2FaCallable = httpsCallable(functions, 'verify2Fa');

export const getAuthInstance = () => auth;
export const getFirestoreInstance = () => db;
export const getStorageInstance = () => storage;
export const onAuthStateChanged = firebaseOnAuthStateChanged;