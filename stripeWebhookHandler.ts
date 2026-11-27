import { Router, Request, Response, raw } from 'express';
import Stripe from 'stripe';
import * as admin from 'firebase-admin';
import { STRIPE_ANCHORS, FIAT_TO_IO_RATIO, type StripeAnchorProduct } from './src/stores/anchorsData';

const router = Router();
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || '';
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

const settleGroundingPayment = async (eventId: string, userId: string, baseAmountCents: number) => {
  const db = admin.firestore();
  const userRef = db.collection('users').doc(userId);
  const ledgerRef = db.collection('ledgers').doc(userId);
  const eventRef = db.collection('stripeWebhookEvents').doc(eventId);

  await db.runTransaction(async (transaction) => {
    const [userDoc, processedEvent] = await Promise.all([
      transaction.get(userRef),
      transaction.get(eventRef),
    ]);

    if (processedEvent.exists) {
      return;
    }
    if (!userDoc.exists) {
      throw new Error('User node does not exist.');
    }

    transaction.update(userRef, {
      'iowb.isGrounded': true,
      'iowb.lastGroundingTs': admin.firestore.FieldValue.serverTimestamp(),
      status: 'EQUITY_GROUNDED',
    });
    transaction.set(
      ledgerRef,
      {
        fiat_repatriable_ceiling: admin.firestore.FieldValue.increment(baseAmountCents / 100),
        last_updated: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    transaction.create(eventRef, {
      eventId,
      userId,
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });
};

const settleEntitySponsorshipPayment = async (
  eventId: string,
  redemptionId: string,
  codeHash: string,
  entityId: string,
  targetUid: string,
  baseAmountCents: number
) => {
  const db = admin.firestore();
  const redemptionRef = db.collection('entity_sponsorship_redemptions').doc(redemptionId);
  const codeRef = db.collection('entity_sponsorship_codes').doc(codeHash);
  const targetRef = db.collection('users').doc(targetUid);
  const ledgerRef = db.collection('ledgers').doc(entityId);
  const eventRef = db.collection('stripeWebhookEvents').doc(eventId);

  await db.runTransaction(async (transaction) => {
    const [redemption, code, target, processedEvent] = await Promise.all([
      transaction.get(redemptionRef),
      transaction.get(codeRef),
      transaction.get(targetRef),
      transaction.get(eventRef),
    ]);

    if (processedEvent.exists || redemption.data()?.status === 'SUCCEEDED') {
      return;
    }
    if (!redemption.exists || !code.exists || redemption.data()?.targetUid !== targetUid) {
      throw new Error('Entity sponsorship redemption was not found.');
    }
    transaction.set(
      targetRef,
      {
        iowb: {
          isGrounded: true,
          lastGroundingTs: admin.firestore.FieldValue.serverTimestamp(),
        },
        status: 'EQUITY_GROUNDED',
      },
      { merge: true }
    );
    transaction.set(
      ledgerRef,
      {
        fiat_repatriable_ceiling: admin.firestore.FieldValue.increment(baseAmountCents / 100),
        last_updated: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    transaction.update(redemptionRef, {
      status: 'SUCCEEDED',
      settledAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    transaction.create(eventRef, {
      eventId,
      paymentFlow: 'entity_sponsorship',
      entityId,
      targetUid,
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });
};

const releaseFailedEntitySponsorship = async (
  eventId: string,
  redemptionId: string,
  codeHash: string
) => {
  const db = admin.firestore();
  const redemptionRef = db.collection('entity_sponsorship_redemptions').doc(redemptionId);
  const codeRef = db.collection('entity_sponsorship_codes').doc(codeHash);
  const eventRef = db.collection('stripeWebhookEvents').doc(eventId);

  await db.runTransaction(async (transaction) => {
    const [redemption, code, processedEvent] = await Promise.all([
      transaction.get(redemptionRef),
      transaction.get(codeRef),
      transaction.get(eventRef),
    ]);
    if (processedEvent.exists) return;

    if (redemption.exists && code.exists && redemption.data()?.status !== 'FAILED' && redemption.data()?.status !== 'SUCCEEDED') {
      transaction.update(codeRef, { redemptionCount: admin.firestore.FieldValue.increment(-1) });
      transaction.update(redemptionRef, {
        status: 'FAILED',
        failedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
    transaction.create(eventRef, {
      eventId,
      paymentFlow: 'entity_sponsorship',
      redemptionId,
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });
};

// Note: This route requires the raw body for signature verification
router.post('/webhook', raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  if (!stripe || !endpointSecret) {
    console.info('[STRIPE_WEBHOOK] Stripe webhook skipped because the server is not configured.');
    return res.status(200).json({ received: true, configured: false });
  }

  const sig = req.headers['stripe-signature'];
  if (!sig) {
    return res.status(400).json({ error: 'MISSING_STRIPE_SIGNATURE' });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object as Stripe.PaymentIntent;
    if (intent.metadata?.paymentFlow === 'entity_sponsorship') {
      const { redemptionId, codeHash, entityId, targetUid } = intent.metadata;
      const baseAmountCents = Number(intent.metadata.baseAmountCents);
      if (!redemptionId || !codeHash || !entityId || !targetUid || !Number.isSafeInteger(baseAmountCents) || baseAmountCents < 1) {
        console.error('[STRIPE_WEBHOOK] Invalid entity sponsorship metadata:', intent.id);
        return res.status(400).json({ error: 'INVALID_SPONSORSHIP_METADATA' });
      }

      try {
        await settleEntitySponsorshipPayment(event.id, redemptionId, codeHash, entityId, targetUid, baseAmountCents);
      } catch (error) {
        console.error('[STRIPE_WEBHOOK] Entity sponsorship settlement failed:', error);
        return res.status(500).json({ error: 'DATABASE_MUTATION_FAILED' });
      }
      return res.json({ received: true });
    }

    const userId = intent.metadata?.firebaseUid;
    const baseAmountCents = Number(intent.metadata?.baseAmountCents);

    if (intent.metadata?.paymentFlow === 'grounding') {
      if (!userId || !Number.isSafeInteger(baseAmountCents) || baseAmountCents < 1) {
        console.error('[STRIPE_WEBHOOK] Invalid grounding payment metadata:', intent.id);
        return res.status(400).json({ error: 'INVALID_GROUNDING_METADATA' });
      }

      try {
        await settleGroundingPayment(event.id, userId, baseAmountCents);
      } catch (error) {
        console.error('[STRIPE_WEBHOOK] Bank payment settlement failed:', error);
        return res.status(500).json({ error: 'DATABASE_MUTATION_FAILED' });
      }
    }

    return res.json({ received: true });
  }

  if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object as Stripe.PaymentIntent;
    if (intent.metadata?.paymentFlow === 'entity_sponsorship') {
      const { redemptionId, codeHash } = intent.metadata;
      if (!redemptionId || !codeHash) {
        console.error('[STRIPE_WEBHOOK] Missing failed entity sponsorship identifiers:', intent.id);
        return res.status(400).json({ error: 'INVALID_SPONSORSHIP_METADATA' });
      }
      try {
        await releaseFailedEntitySponsorship(event.id, redemptionId, codeHash);
      } catch (error) {
        console.error('[STRIPE_WEBHOOK] Unable to release failed sponsorship redemption:', error);
        return res.status(500).json({ error: 'DATABASE_MUTATION_FAILED' });
      }
    }
    return res.json({ received: true });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.paymentFlow === 'pinchin') {
      return res.json({ received: true });
    }
    const userId = session.metadata?.userId;
    const priceId = session.metadata?.priceId;

    if (session.metadata?.paymentFlow === 'grounding') {
      const baseAmountCents = Number(session.metadata.baseAmountCents);
      if (!userId || !Number.isSafeInteger(baseAmountCents) || baseAmountCents < 1) {
        console.error('[STRIPE_WEBHOOK] Invalid grounding checkout metadata:', session.id);
        return res.status(400).json({ error: 'INVALID_GROUNDING_METADATA' });
      }

      try {
        await settleGroundingPayment(event.id, userId, baseAmountCents);
      } catch (error) {
        console.error('[STRIPE_WEBHOOK] Card payment settlement failed:', error);
        return res.status(500).json({ error: 'DATABASE_MUTATION_FAILED' });
      }
      return res.json({ received: true });
    }

    if (!userId || !priceId) {
      console.error('[STRIPE_WEBHOOK] Missing metadata in session:', session.id);
      return res.status(400).json({ error: 'MISSING_METADATA' });
    }

    // Look up anchor configuration
    const anchor = STRIPE_ANCHORS.find((a: StripeAnchorProduct) => a.priceId === priceId);
    if (!anchor) {
      console.error('[STRIPE_WEBHOOK] Unrecognized priceId:', priceId);
      return res.status(400).json({ error: 'INVALID_PRODUCT' });
    }

    // Calculate Tokenomics Allocation
    const baseIO = anchor.fiatPrice / FIAT_TO_IO_RATIO;
    const creditedIO = baseIO * anchor.multiplier;

    try {
      const db = admin.firestore();
      const userRef = db.collection('users').doc(userId);
      const ledgerRef = db.collection('ledgers').doc(userId);

      await db.runTransaction(async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists) throw new Error("User node does not exist.");

        const currentBalance = userDoc.data()?.iowb?.balance || 0;

        // 1. Increment User Balance & Set Grounded Status
        transaction.update(userRef, {
          'iowb.balance': admin.firestore.FieldValue.increment(creditedIO),
          'iowb.isGrounded': true,
          'iowb.lastGroundingTs': admin.firestore.FieldValue.serverTimestamp(),
          'status': 'EQUITY_GROUNDED'
        });

        // 2. Update Repatriable Ceiling (Principal USD Only)
        transaction.set(ledgerRef, {
          fiat_repatriable_ceiling: admin.firestore.FieldValue.increment(anchor.fiatPrice),
          last_updated: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        console.log(`[STRIPE_WEBHOOK] Successfully grounded node ${userId}. Credited: ${creditedIO} IO$`);
      });
    } catch (error) {
      console.error('[STRIPE_WEBHOOK] Firestore Transaction Failed:', error);
      return res.status(500).json({ error: 'DATABASE_MUTATION_FAILED' });
    }
  }

  res.json({ received: true });
});

export default router;
