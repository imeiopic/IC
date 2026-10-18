import { initializeApp, getApps } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions';

const app = getApps().length ? getApps()[0] : initializeApp();
const db = getFirestore(app);

type DeviceStatus = 'trusted' | 'pending' | 'revoked';

const userDevicesCollection = (uid: string) => db.collection('users').doc(uid).collection('devices');

const buildDeviceSummary = async (uid: string) => {
  const snapshot = await userDevicesCollection(uid).get();
  const summary = {
    trustedCount: 0,
    pendingCount: 0,
    revokedCount: 0,
    knownCount: snapshot.size,
  };

  snapshot.forEach((entry) => {
    const status = entry.get('status');
    if (status === 'trusted') summary.trustedCount += 1;
    if (status === 'pending') summary.pendingCount += 1;
    if (status === 'revoked') summary.revokedCount += 1;
  });

  return summary;
};

export const registerUserDevice = functions.https.onCall(async (data: any, context: any) => {
  if (!context?.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }

  const uid = context.auth.uid;
  const deviceId = typeof data?.deviceId === 'string' ? data.deviceId.trim() : '';
  const label = typeof data?.label === 'string' ? data.label.trim() : 'Unknown device';
  const fingerprintHash = typeof data?.fingerprintHash === 'string' ? data.fingerprintHash.trim() : '';
  const metadata = data?.metadata && typeof data.metadata === 'object' ? data.metadata : {};

  if (!deviceId || !fingerprintHash) {
    throw new functions.https.HttpsError('invalid-argument', 'Device ID and fingerprint hash are required.');
  }

  const deviceRef = userDevicesCollection(uid).doc(deviceId);
  const existing = await deviceRef.get();
  const now = FieldValue.serverTimestamp();
  const summaryBefore = await buildDeviceSummary(uid);

  let status: DeviceStatus = 'trusted';
  let isNewDevice = false;

  if (!existing.exists) {
    isNewDevice = true;
    status = summaryBefore.knownCount === 0 ? 'trusted' : 'pending';
    await deviceRef.set({
      label,
      fingerprintHash,
      status,
      createdAt: now,
      firstSeenAt: now,
      lastSeenAt: now,
      metadata,
    }, { merge: true });
  } else {
    status = (existing.get('status') as DeviceStatus) || 'trusted';
    await deviceRef.set({
      label,
      fingerprintHash,
      lastSeenAt: now,
      metadata,
    }, { merge: true });
  }

  const summaryAfter = await buildDeviceSummary(uid);
  await db.collection('users').doc(uid).set({
    currentDeviceId: deviceId,
    deviceSummary: summaryAfter,
    lastDeviceSeenAt: now,
    hasPendingDevice: summaryAfter.pendingCount > 0,
  }, { merge: true });

  return {
    success: true,
    device: {
      deviceId,
      label,
      fingerprintHash,
      status,
      metadata,
    },
    isNewDevice,
    requiresApproval: status === 'pending',
    message: isNewDevice
      ? status === 'pending'
        ? 'New device detected. Review and trust this device from your profile.'
        : 'Primary device registered.'
      : status === 'revoked'
        ? 'This device has been revoked.'
        : 'Device recognized.',
  };
});

export const listUserDevices = functions.https.onCall(async (_data: any, context: any) => {
  if (!context?.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }

  const snapshot = await userDevicesCollection(context.auth.uid).orderBy('lastSeenAt', 'desc').get();
  return {
    success: true,
    devices: snapshot.docs.map((entry) => ({
      deviceId: entry.id,
      ...entry.data(),
    })),
  };
});

export const updateUserDeviceStatus = functions.https.onCall(async (data: any, context: any) => {
  if (!context?.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }

  const uid = context.auth.uid;
  const deviceId = typeof data?.deviceId === 'string' ? data.deviceId.trim() : '';
  const status = data?.status as DeviceStatus;

  if (!deviceId || !['trusted', 'pending', 'revoked'].includes(status)) {
    throw new functions.https.HttpsError('invalid-argument', 'A valid device ID and status are required.');
  }

  const deviceRef = userDevicesCollection(uid).doc(deviceId);
  const existing = await deviceRef.get();

  if (!existing.exists) {
    throw new functions.https.HttpsError('not-found', 'Device record not found.');
  }

  const now = FieldValue.serverTimestamp();
  await deviceRef.set({
    status,
    lastStatusChangedAt: now,
    trustedAt: status === 'trusted' ? now : existing.get('trustedAt') || null,
    revokedAt: status === 'revoked' ? now : null,
  }, { merge: true });

  const summary = await buildDeviceSummary(uid);
  await db.collection('users').doc(uid).set({
    deviceSummary: summary,
    hasPendingDevice: summary.pendingCount > 0,
  }, { merge: true });

  return {
    success: true,
    deviceId,
    status,
    message: status === 'trusted' ? 'Device trusted.' : status === 'revoked' ? 'Device revoked.' : 'Device marked pending.',
  };
});