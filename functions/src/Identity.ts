// functions/src/identity.ts
import { initializeApp, getApps } from 'firebase-admin/app';
import { FieldValue, GeoPoint, Timestamp, getFirestore } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions';

const app = getApps().length ? getApps()[0] : initializeApp();
const db = getFirestore(app);

export const generateGenesisBinding = functions.https.onCall(async (request) => {
  if (!request.auth) throw new functions.https.HttpsError('unauthenticated', 'Node not grounded.');

  const { lat, lng, alt } = request.data;
  const timestamp = Timestamp.now().toMillis();

  // The Spatiotemporal Hash: The "True ID"
  const bindingID = `IO-${lat.toFixed(6)}-${lng.toFixed(6)}-${timestamp}`;

  await db
    .collection('users')
    .doc(request.auth.uid)
    .set(
      {
        genesis: {
          bindingID,
          coords: new GeoPoint(lat, lng),
          altitude: alt,
          timestamp: FieldValue.serverTimestamp()
        },
        status: 'SPATIOTEMPORAL_BOUND'
      },
      { merge: true }
    );

  return { bindingID };
});
