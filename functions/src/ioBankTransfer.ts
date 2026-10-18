import { initializeApp, getApps } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions';

const app = getApps().length ? getApps()[0] : initializeApp();
const db = getFirestore(app);

const MAX_TRANSFER_AMOUNT = 1_000_000;

const isConnectedNode = (data: FirebaseFirestore.DocumentData): boolean => {
  return data.status === 'EQUITY_GROUNDED' || data.identityStatus === 'SYMMETRY_GRANTED';
};

export const transferIOBankFunds = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication is required to transfer IO$.');
  }

  const senderId = request.auth.uid;
  const recipientId = typeof request.data?.toNode === 'string' ? request.data.toNode.trim() : '';
  const rawAmount = Number(request.data?.amount);
  const transferId = typeof request.data?.transferId === 'string' ? request.data.transferId.trim() : '';

  if (!recipientId || recipientId === senderId) {
    throw new functions.https.HttpsError('invalid-argument', 'A different recipient node is required.');
  }
  if (!Number.isFinite(rawAmount) || rawAmount <= 0 || rawAmount > MAX_TRANSFER_AMOUNT) {
    throw new functions.https.HttpsError('invalid-argument', 'Transfer amount must be greater than zero and within the transfer limit.');
  }
  if (!transferId || !/^[A-Za-z0-9_-]{8,100}$/.test(transferId)) {
    throw new functions.https.HttpsError('invalid-argument', 'A retry-safe transfer ID is required.');
  }

  const amount = Math.round(rawAmount * 100) / 100;
  const senderRef = db.collection('users').doc(senderId);
  const recipientRef = db.collection('users').doc(recipientId);
  const transferRef = db.collection('io_transfers').doc(transferId);

  return db.runTransaction(async (transaction) => {
    const existingTransfer = await transaction.get(transferRef);
    if (existingTransfer.exists) {
      const existing = existingTransfer.data();
      if (existing?.senderId !== senderId || existing?.recipientId !== recipientId || existing?.amount !== amount) {
        throw new functions.https.HttpsError('already-exists', 'That transfer ID is already in use.');
      }
      return { success: true, transferId, amount, status: 'ALREADY_SETTLED' };
    }

    const senderSnapshot = await transaction.get(senderRef);
    const recipientSnapshot = await transaction.get(recipientRef);
    if (!senderSnapshot.exists) {
      throw new functions.https.HttpsError('not-found', 'Sender node account was not found.');
    }
    if (!recipientSnapshot.exists || !isConnectedNode(recipientSnapshot.data() || {})) {
      throw new functions.https.HttpsError('failed-precondition', 'Recipient must be a connected node.');
    }

    const senderBalance = Number(senderSnapshot.data()?.iowb?.balance ?? 0);
    const recipientBalance = Number(recipientSnapshot.data()?.iowb?.balance ?? 0);
    if (!Number.isFinite(senderBalance) || senderBalance < amount) {
      throw new functions.https.HttpsError('failed-precondition', 'Insufficient IO bank balance.');
    }
    if (!Number.isFinite(recipientBalance)) {
      throw new functions.https.HttpsError('failed-precondition', 'Recipient IO bank account is invalid.');
    }

    const now = FieldValue.serverTimestamp();
    transaction.update(senderRef, {
      'iowb.balance': Math.round((senderBalance - amount) * 100) / 100,
      'iowb.lastTransferAt': now
    });
    transaction.update(recipientRef, {
      'iowb.balance': Math.round((recipientBalance + amount) * 100) / 100,
      'iowb.lastTransferAt': now
    });
    transaction.create(transferRef, {
      senderId,
      recipientId,
      amount,
      currency: 'IO$',
      status: 'SETTLED',
      createdAt: now
    });

    return { success: true, transferId, amount, status: 'SETTLED' };
  });
});