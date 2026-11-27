import { randomUUID } from 'crypto';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions';
import {
  buildBiometricHashFromDescriptor,
  computeDescriptorDistance,
  isDescriptorMatch,
  isValidFaceDescriptor,
} from './biometricUtils';
import { createFaceDescriptor, FaceRecognitionError } from './faceRecognitionService';

const app = getApps().length ? getApps()[0] : initializeApp();
const db = getFirestore(app);
const biometricOptions = { memory: '1GiB' as const, timeoutSeconds: 60 };

const createDescriptor = async (imageData: string): Promise<number[]> => {
  try {
    return await createFaceDescriptor(imageData);
  } catch (error) {
    if (error instanceof FaceRecognitionError) {
      const code = error.kind === 'invalid-image' ? 'invalid-argument' : 'failed-precondition';
      throw new functions.https.HttpsError(code, error.message);
    }

    console.error('Face recognition model failed to process a capture.', error);
    throw new functions.https.HttpsError('internal', 'Face recognition is temporarily unavailable.');
  }
};

export const biometricEnroll = functions.https.onCall(biometricOptions, async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }

  const uid = request.auth.uid;
  const data = request.data;
  const imageData = typeof data?.imageData === 'string' ? data.imageData : '';
  if (!imageData) {
    throw new functions.https.HttpsError('invalid-argument', 'A face image is required for enrollment.');
  }

  const descriptor = await createDescriptor(imageData);
  const biometricHash = buildBiometricHashFromDescriptor(descriptor);
  await db.collection('users').doc(uid).set({
    biometricDescriptor: descriptor,
    biometricHash,
    biometricEnrolled: true,
    biometricUpdatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  return {
    success: true,
    message: 'Biometric enrollment successful.',
    biometricLoginStatus: 'enrolled',
    biometricHash,
  };
});

export const biometricLookup = functions.https.onCall(biometricOptions, async (request) => {
  const data = request.data;
  const imageData = typeof data?.imageData === 'string' ? data.imageData : '';
  if (!imageData) {
    throw new functions.https.HttpsError('invalid-argument', 'A face image is required for biometric lookup.');
  }

  const incomingDescriptor = await createDescriptor(imageData);
  const usersSnapshot = await db.collection('users').select('biometricDescriptor').get();

  let matchedUser: any = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  usersSnapshot.forEach((userDoc) => {
    const storedDescriptor = userDoc.get('biometricDescriptor');

    if (!isValidFaceDescriptor(storedDescriptor)) {
      return;
    }

    const distance = computeDescriptorDistance(storedDescriptor, incomingDescriptor);
    const matched = isDescriptorMatch(storedDescriptor, incomingDescriptor);

    if (matched && distance < bestDistance) {
      matchedUser = userDoc;
      bestDistance = distance;
    }
  });

  if (!matchedUser) {
    return {
      success: true,
      message: 'No matching account found for this face biometric.',
      accountExists: false,
    };
  }

  const customToken = await getAuth(app).createCustomToken(matchedUser.id);

  return {
    success: true,
    message: 'Account found for this face biometric.',
    accountExists: true,
    uid: matchedUser.id,
    customToken,
  };
});

export const biometricRegister = functions.https.onCall(biometricOptions, async (request) => {
  const data = request.data;
  const imageData = typeof data?.imageData === 'string' ? data.imageData : '';
  const fullName = typeof data?.fullName === 'string' ? data.fullName.trim().slice(0, 200) : '';
  if (!imageData || !fullName) {
    throw new functions.https.HttpsError('invalid-argument', 'A face image and full name are required.');
  }

  const descriptor = await createDescriptor(imageData);
  const biometricHash = buildBiometricHashFromDescriptor(descriptor);

  const usersSnapshot = await db.collection('users').select('biometricDescriptor').get();
  const alreadyEnrolled = usersSnapshot.docs.some((userDoc) => {
    const storedDescriptor = userDoc.get('biometricDescriptor');
    return isValidFaceDescriptor(storedDescriptor) && isDescriptorMatch(storedDescriptor, descriptor);
  });
  if (alreadyEnrolled) {
    throw new functions.https.HttpsError('already-exists', 'An account already exists for this face biometric.');
  }

  const uid = randomUUID();
  const auth = getAuth(app);
  await auth.createUser({ uid, displayName: fullName });
  await db.collection('users').doc(uid).set({
    displayName: fullName,
    biometricDescriptor: descriptor,
    biometricHash,
    biometricEnrolled: true,
    biometricUpdatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  return {
    success: true,
    message: 'Account created from face biometric.',
    uid,
    biometricHash,
    customToken: await auth.createCustomToken(uid),
  };
});

export const biometricVerify = functions.https.onCall(biometricOptions, async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }

  const uid = request.auth.uid;
  const data = request.data;
  const imageData = typeof data?.imageData === 'string' ? data.imageData : '';
  if (!imageData) {
    throw new functions.https.HttpsError('invalid-argument', 'A face image is required for verification.');
  }

  const userDoc = await db.collection('users').doc(uid).get();
  const storedDescriptor = userDoc.get('biometricDescriptor');

  if (!isValidFaceDescriptor(storedDescriptor)) {
    return {
      success: false,
      message: 'No biometric enrollment found for this user.',
      biometricLoginStatus: 'no_enrollment',
    };
  }

  const incomingDescriptor = await createDescriptor(imageData);
  const biometricHash = buildBiometricHashFromDescriptor(incomingDescriptor);
  const distance = computeDescriptorDistance(storedDescriptor, incomingDescriptor);
  const matched = isDescriptorMatch(storedDescriptor, incomingDescriptor);

  await db.collection('users').doc(uid).set({
    biometricVerified: matched,
    biometricDistance: distance,
    biometricLastVerifiedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  return {
    success: matched,
    message: matched ? 'Face matched.' : 'Face did not match the enrolled sample.',
    biometricLoginStatus: matched ? 'success' : 'failed_recognition',
    biometricDistance: distance,
    biometricHash,
  };
});
