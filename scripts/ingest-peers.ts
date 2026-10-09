import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { logger } from './utils/logger'; // Assumes a Winston or Pino logger setup

// 1. Initialize with Service Account (Secure, Server-Side)
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!);
initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

/**
 * Atomic Grounding: Ingests pending peers and transitions them to 'active'
 */
async function ingestPeers() {
  const pendingPeers = await db.collection('nodes')
    .where('status', '==', 'pending_verification')
    .get();

  if (pendingPeers.empty) {
    logger.info('[INGEST] No pending peer handshakes detected.');
    return;
  }

  const batch = db.batch();
  let count = 0;

  for (const doc of pendingPeers.docs) {
    const peerData = doc.data();
    try {
      logger.info(`[INGEST] Grounding node: ${doc.id}`);

      // Perform validation (e.g., signature check)
      if (!peerData.signature) throw new Error('Missing cryptographic signature');

      // Update state to 'active'
      batch.update(doc.ref, {
        status: 'active',
        groundedAt: new Date().toISOString(),
      });
      count++;
    } catch (err: any) {
      logger.error(`[INGEST] Grounding failed for ${doc.id}: ${err.message}`);
    }
  }

  await batch.commit();
  logger.info(`[INGEST] Successfully grounded ${count} nodes.`);
}

// Execute with global error trapping
ingestPeers().catch((err) => {
  logger.error('[INGEST_FATAL]', err);
  process.exit(1);
});