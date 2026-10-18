// src/firebase.ts
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFunctions, httpsCallable } from 'firebase/functions';


const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export const biometricEnrollCallable = httpsCallable(functions, 'biometricEnroll');
export const biometricVerifyCallable = httpsCallable(functions, 'biometricVerify');
export const biometricLookupCallable = httpsCallable(functions, 'biometricLookup');
export const registerUserDeviceCallable = httpsCallable(functions, 'registerUserDevice');
export const listUserDevicesCallable = httpsCallable(functions, 'listUserDevices');
export const updateUserDeviceStatusCallable = httpsCallable(functions, 'updateUserDeviceStatus');
export const transferIOBankFundsCallable = httpsCallable(functions, 'transferIOBankFunds');
export const send2faCallable = httpsCallable(functions, 'send2fa');
export const verify2FaCallable = httpsCallable(functions, 'verify2fa');