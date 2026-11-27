import { createHash, randomBytes } from 'node:crypto';
import { initializeApp, getApps } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions';
import Stripe from 'stripe';
import { PlaidClient, PlaidEnvironment, Plaid } from 'plaid';
import { getPinchInItem, pinchInCardFeeCents } from './pinchInCatalog';

const app = getApps().length ? getApps()[0] : initializeApp();
const db = getFirestore(app);
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || '';
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, { apiVersion: '2026-09-30.endive' as any }) : null;
const plaidClientId = process.env.PLAID_CLIENT_ID || '';
const plaidSecret = process.env.PLAID_SECRET || '';
const plaidEnvironment = process.env.PLAID_ENV === 'production' ? PlaidEnvironment.Production : PlaidEnvironment.Sandbox;
const plaidClient = plaidClientId && plaidSecret
  ? new PlaidClient({
      clientId: plaidClientId,
      secret: plaidSecret,
      environment: plaidEnvironment,
    })
  : null;

const createMockClientSecret = () => `mock_financial_session_${Date.now()}_${Math.random().toString(16).slice(2)}`;
const normalizeSponsorshipCode = (code: string) =>
  code.replace(/^IOPIC-SPONSOR:/i, '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
const hashSponsorshipCode = (code: string) =>
  createHash('sha256').update(normalizeSponsorshipCode(code)).digest('hex');
const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const getPaymentBank = async (uid: string, bankId: string) => {
  if (!stripe) {
    throw new functions.https.HttpsError('failed-precondition', 'Stripe bank payments are not configured.');
  }
  const userDoc = await db.collection('users').doc(uid).get();
  const userData = userDoc.data() ?? {};
  const linkedBanks = Array.isArray(userData.linkedBanks) ? userData.linkedBanks : [];
  const bank = linkedBanks.find(
    (linkedBank: Record<string, unknown>) => linkedBank.id === bankId && linkedBank.status === 'active'
  );
  if (!bank || typeof bank.accountId !== 'string' || !bank.accountId.startsWith('fca_') ||
      typeof bank.sessionId !== 'string' || !bank.sessionId ||
      typeof userData.stripeCustomerId !== 'string' || !userData.stripeCustomerId) {
    throw new functions.https.HttpsError('failed-precondition', 'This bank is not ready for ACH payments. Relink it to Stripe and try again.');
  }
  const customerId: string = userData.stripeCustomerId;
  const accountId: string = bank.accountId;
  const session = await stripe.financialConnections.sessions.retrieve(bank.sessionId);
  if (
    session.account_holder?.customer !== customerId ||
    !session.permissions.includes('payment_method') ||
    !session.accounts?.data?.some((account) => account.id === accountId)
  ) {
    throw new functions.https.HttpsError('failed-precondition', 'Relink this bank to enable secure ACH payments.');
  }
  return { customerId, accountId };
};

const getStripeCustomerId = async (uid: string, claims: Record<string, unknown>) => {
  const userRef = db.collection('users').doc(uid);
  const userDoc = await userRef.get();
  const existingCustomerId = userDoc.data()?.stripeCustomerId;
  if (typeof existingCustomerId === 'string' && existingCustomerId) {
    return existingCustomerId;
  }

  if (!stripe) {
    throw new functions.https.HttpsError('failed-precondition', 'Stripe is not configured for bank payments.');
  }

  const customer = await stripe.customers.create(
    {
      ...(typeof claims.email === 'string' ? { email: claims.email } : {}),
      ...(typeof claims.name === 'string' ? { name: claims.name } : {}),
      metadata: { firebaseUid: uid },
    },
    { idempotencyKey: `firebase-user-${uid}` }
  );
  await userRef.set({ stripeCustomerId: customer.id }, { merge: true });
  return customer.id;
};

const resolveAchEntryClass = (flowName: string): 'web' | 'ccd' | 'ppd' => {
  switch (flowName) {
    case 'business_molecule':
    case 'hub_settlement':
    case 'peer_to_peer':
      return 'ccd';
    case 'issac_maintenance':
    case 'recurring_stakeholder':
      return 'ppd';
    default:
      return 'web';
  }
};

export const createPlaidLinkToken = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication is required to link a bank.');
  }

  if (!plaidClient) {
    throw new functions.https.HttpsError('failed-precondition', 'Plaid is not configured for bank verification.');
  }

  try {
    const response = await plaidClient.link.createToken({
      user: { client_user_id: request.auth.uid },
      client_name: 'IOPIC',
      products: [Plaid.Products.Auth],
      country_codes: ['US'],
      language: 'en',
      webhook: process.env.PLAID_WEBHOOK_URL || undefined,
    });

    return {
      success: true,
      linkToken: response.data.link_token,
      expiration: response.data.expiration,
      requestId: response.data.request_id,
    };
  } catch (error) {
    console.error('[PLAID] Failed to create link token:', error);
    throw new functions.https.HttpsError('internal', 'Unable to initialize Plaid bank verification.', error);
  }
});

export const exchangePlaidPublicToken = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication is required to verify a bank account.');
  }

  if (!plaidClient) {
    throw new functions.https.HttpsError('failed-precondition', 'Plaid is not configured for bank verification.');
  }

  const publicToken = typeof request.data?.publicToken === 'string' ? request.data.publicToken.trim() : '';
  const bankName = typeof request.data?.bankName === 'string' ? request.data.bankName.trim() : 'Linked Bank';
  const inputBankId = typeof request.data?.bankId === 'string' ? request.data.bankId.trim() : '';
  if (!publicToken) {
    throw new functions.https.HttpsError('invalid-argument', 'A Plaid public token is required.');
  }

  try {
    const exchangeResponse = await plaidClient.item.exchangePublicToken({ public_token: publicToken });
    const authResponse = await plaidClient.auth.get({ access_token: exchangeResponse.data.access_token });

    const firstAccount = authResponse.data.accounts.find(
      (account) => account.type === 'deposit' || account.subtype === 'checking' || account.subtype === 'savings'
    ) ?? authResponse.data.accounts[0];

    if (!firstAccount) {
      throw new functions.https.HttpsError('failed-precondition', 'No bank account was returned by Plaid.');
    }

    const achNumbers = authResponse.data.numbers.ach ?? [];
    const matchedAch = achNumbers.find((entry) => entry.account_id === firstAccount.account_id) ?? achNumbers[0];
    const bankId = inputBankId || `plaid_${firstAccount.account_id}`;
    const bankFingerprint = createHash('sha256')
      .update(`${request.auth.uid}:${firstAccount.account_id}:${bankName}`)
      .digest('hex');

    const userRef = db.collection('users').doc(request.auth.uid);
    const userSnapshot = await userRef.get();
    const existingBanks = Array.isArray(userSnapshot.data()?.linkedBanks) ? userSnapshot.data()?.linkedBanks : [];
    const nextBanks = existingBanks.filter((bank: Record<string, unknown>) => bank.id !== bankId);

    const linkedBank = {
      id: bankId,
      name: bankName || firstAccount.name,
      accountId: firstAccount.account_id,
      accountMask: firstAccount.mask || null,
      routingNumber: matchedAch?.routing || null,
      institutionName: authResponse.data.item?.institution_id || null,
      plaidItemId: exchangeResponse.data.item_id,
      plaidAccountId: firstAccount.account_id,
      bankFingerprint,
      provider: 'plaid',
      status: 'active',
      linkedAt: FieldValue.serverTimestamp(),
    };

    await userRef.set(
      {
        linkedBanks: [...nextBanks, linkedBank],
        iowb: {
          ...(userSnapshot.data()?.iowb ?? {}),
          isGrounded: true,
          lastGroundingTs: FieldValue.serverTimestamp(),
        },
        status: 'EQUITY_GROUNDED',
      },
      { merge: true }
    );

    return {
      success: true,
      bankId: linkedBank.id,
      accountId: linkedBank.accountId,
      bankName: linkedBank.name,
      bankFingerprint,
    };
  } catch (error) {
    console.error('[PLAID] Failed to exchange public token:', error);
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    throw new functions.https.HttpsError('internal', 'Unable to verify the Plaid bank account.', error);
  }
});

export const handleOrderTakerTransferEvent = functions.https.onRequest(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const rawBody = req.rawBody as Buffer | undefined;

  if (!signature || !rawBody) {
    res.status(400).send('Missing Stripe webhook signature or payload.');
    return;
  }

  let event: Stripe.Event | null = null;
  try {
    event = stripe
      ? stripe.webhooks.constructEvent(rawBody, signature as string, process.env.STRIPE_WEBHOOK_SECRET || '')
      : null;
    if (!event) {
      throw new Error('Stripe is not configured.');
    }
  } catch (error) {
    console.error('[ORDER_TAKER_WEBHOOK] Invalid Stripe signature:', error);
    res.status(400).send('Invalid Stripe signature.');
    return;
  }

  const paymentIntent = event.data.object as Stripe.PaymentIntent;

  if (event.type === 'payment_intent.succeeded' || event.type === 'payment_intent.processing') {
    const flow = paymentIntent.metadata?.paymentFlow || 'web';
    const achClass = resolveAchEntryClass(flow);

    await db.collection('order_taker_transfers').doc(paymentIntent.id).set(
      {
        eventType: event.type,
        paymentIntentId: paymentIntent.id,
        amountCents: paymentIntent.amount,
        currency: paymentIntent.currency,
        flow,
        achClass,
        stripeCustomerId: paymentIntent.customer,
        metadata: paymentIntent.metadata || {},
        status: 'LOCKED',
        createdAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }

  if (event.type === 'payment_intent.payment_failed') {
    await db.collection('order_taker_transfers').doc(paymentIntent.id).set(
      {
        eventType: event.type,
        paymentIntentId: paymentIntent.id,
        amountCents: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'FAILED',
        metadata: paymentIntent.metadata || {},
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }

  res.status(200).json({ received: true });
});

export const createFinancialSession = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication is required to link a bank.');
  }

  if (!stripe) {
    return {
      success: true,
      clientSecret: createMockClientSecret(),
      sessionId: `mock_session_${Date.now()}`,
      mockMode: true,
    };
  }

  try {
    const customerId = await getStripeCustomerId(request.auth.uid, request.auth.token);
    const session = await stripe.financialConnections.sessions.create({
      permissions: ['payment_method', 'balances', 'transactions'],
      account_holder: {
        type: 'customer',
        customer: customerId,
      },
    });

    return {
      success: true,
      clientSecret: session.client_secret,
      sessionId: session.id,
      mockMode: false,
    };
  } catch (error: any) {
    console.error('[BANK_LINKING] Failed to create Stripe session:', error);
    throw new functions.https.HttpsError('internal', 'Unable to create a financial connections session.', error);
  }
});

export const verifyFinancialSession = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication is required to verify a bank link.');
  }

  const sessionId = typeof request.data?.sessionId === 'string' ? request.data.sessionId.trim() : '';
  const bankDetails = request.data?.bankDetails ?? {};

  if (!sessionId) {
    throw new functions.https.HttpsError('invalid-argument', 'A valid Stripe session ID is required.');
  }

  const bankId = typeof bankDetails.id === 'string' && bankDetails.id ? bankDetails.id : `bank_${Date.now()}`;
  const bankName = typeof bankDetails.name === 'string' && bankDetails.name ? bankDetails.name : 'Linked Bank';
  const resolvedAccountId = `acct_${request.auth.uid}_${Date.now()}`;

  const userRef = db.collection('users').doc(request.auth.uid);
  const userDoc = await userRef.get();
  const existingBanks = Array.isArray(userDoc.data()?.linkedBanks) ? userDoc.data()?.linkedBanks : [];
  const nextBanks = existingBanks.filter((bank: Record<string, unknown>) => bank.id !== bankId);

  const linkedBank = {
    id: bankId,
    name: bankName,
    accountId: resolvedAccountId,
    sessionId,
    status: 'active',
    linkedAt: FieldValue.serverTimestamp(),
  };

  if (stripe) {
    try {
      const session = await stripe.financialConnections.sessions.retrieve(sessionId);
      const customerId = userDoc.data()?.stripeCustomerId;
      if (typeof customerId !== 'string' || session.account_holder?.customer !== customerId) {
        throw new functions.https.HttpsError('permission-denied', 'This financial connection does not belong to the signed-in user.');
      }

      const accountId = session.accounts?.data?.[0]?.id ?? resolvedAccountId;
      if (!session.accounts?.data?.[0]?.id) {
        throw new functions.https.HttpsError('failed-precondition', 'Stripe did not return a linked bank account.');
      }
      linkedBank.accountId = accountId;
    } catch (error) {
      console.error('[BANK_LINKING] Unable to verify financial session metadata:', error);
      if (error instanceof functions.https.HttpsError) {
        throw error;
      }
      throw new functions.https.HttpsError('internal', 'Unable to verify the linked bank account.', error);
    }
  }

  await userRef.set(
    {
      linkedBanks: [...nextBanks, linkedBank],
      iowb: {
        ...(userDoc.data()?.iowb ?? {}),
        isGrounded: true,
        lastGroundingTs: FieldValue.serverTimestamp(),
      },
      status: 'EQUITY_GROUNDED',
    },
    { merge: true }
  );

  return {
    success: true,
    accountId: linkedBank.accountId,
    sessionId,
    bankId,
    bankName,
    linkedBank,
  };
});

export const createGroundingBankPaymentIntent = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication is required to make a bank payment.');
  }

  if (!stripe) {
    throw new functions.https.HttpsError('failed-precondition', 'Stripe bank payments are not configured.');
  }

  const bankId = typeof request.data?.bankId === 'string' ? request.data.bankId.trim() : '';
  const memberCount = Number(request.data?.memberCount);
  const paymentAttemptId =
    typeof request.data?.paymentAttemptId === 'string' ? request.data.paymentAttemptId : '';
  if (
    !bankId ||
    !Number.isSafeInteger(memberCount) ||
    memberCount < 1 ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(paymentAttemptId)
  ) {
    throw new functions.https.HttpsError('invalid-argument', 'Choose a linked bank and provide a valid member count.');
  }

  const amount = 500 + memberCount * 500;
  if (!Number.isSafeInteger(amount) || amount > 99_999_999) {
    throw new functions.https.HttpsError('invalid-argument', 'The grounding amount is outside Stripe’s supported range.');
  }

  const { customerId, accountId } = await getPaymentBank(request.auth.uid, bankId);

  const ipAddress = request.rawRequest.ip;
  const userAgent = request.rawRequest.get('user-agent');
  const billingName = typeof request.data?.billingName === 'string' ? request.data.billingName.trim() : '';
  if (!billingName) {
    throw new functions.https.HttpsError('invalid-argument', 'Enter the account holder’s name to authorize the ACH payment.');
  }
  if (!ipAddress || !userAgent) {
    throw new functions.https.HttpsError('failed-precondition', 'Unable to record the required ACH authorization details.');
  }

  try {
    const intent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      customer: customerId,
      payment_method_data: {
        type: 'us_bank_account',
        us_bank_account: { financial_connections_account: accountId },
        billing_details: {
          name: billingName,
          ...(typeof request.auth.token.email === 'string' ? { email: request.auth.token.email } : {}),
        },
      },
      confirm: true,
      mandate_data: {
        customer_acceptance: {
          type: 'online',
          online: { ip_address: ipAddress, user_agent: userAgent },
        },
      },
      metadata: {
        firebaseUid: request.auth.uid,
        paymentFlow: 'grounding',
        baseAmountCents: String(amount),
        bankId,
        paymentAttemptId,
        memberCount: String(memberCount),
        fundingMode: request.data?.fundingMode === 'invitee' ? 'invitee' : 'grounding',
      },
    }, { idempotencyKey: `grounding-bank-${request.auth.uid}-${paymentAttemptId}` });

    if (intent.status !== 'succeeded' && intent.status !== 'processing') {
      throw new functions.https.HttpsError(
        'failed-precondition',
        `Stripe could not complete the bank payment (status: ${intent.status}).`
      );
    }

    return { success: true, paymentIntentId: intent.id, status: intent.status };
  } catch (error) {
    console.error('[BANK_PAYMENT] Failed to create Stripe ACH payment:', error);
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    throw new functions.https.HttpsError('internal', 'Stripe could not process the bank payment.', error);
  }
});

export const createPinchInCardCheckoutSession = functions.https.onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in before starting checkout.');
  }
  if (!stripe) {
    throw new functions.https.HttpsError('failed-precondition', 'Stripe is not configured for PinchIn.');
  }
  const item = getPinchInItem(request.data?.itemId);
  const paymentAttemptId = typeof request.data?.paymentAttemptId === 'string' ? request.data.paymentAttemptId : '';
  if (!item || !isUuid(paymentAttemptId)) {
    throw new functions.https.HttpsError('invalid-argument', 'Select a valid contribution.');
  }
  const frontendUrl = process.env.FRONTEND_URL || (process.env.FUNCTIONS_EMULATOR === 'true' ? 'http://localhost:3000' : '');
  let baseUrl: URL;
  try {
    baseUrl = new URL(frontendUrl);
    if (baseUrl.username || baseUrl.password || baseUrl.pathname !== '/' || baseUrl.search || baseUrl.hash ||
        (baseUrl.protocol !== 'https:' && !(baseUrl.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(baseUrl.hostname)))) {
      throw new Error('Invalid frontend URL');
    }
  } catch (error) {
    console.error('[PINCHIN] Invalid FRONTEND_URL configuration:', error);
    throw new functions.https.HttpsError('failed-precondition', 'PinchIn checkout return URL is not configured.');
  }

  const feeCents = pinchInCardFeeCents(item.amountCents);
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      allowed_payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: `PinchIn: ${item.name}` },
            unit_amount: item.amountCents,
          },
          quantity: 1,
        },
        {
          price_data: {
            currency: 'usd',
            product_data: { name: 'Credit/debit card processing fee (1.5%)' },
            unit_amount: feeCents,
          },
          quantity: 1,
        },
      ],
      success_url: new URL('/pinchin?checkout=returned', baseUrl).toString(),
      cancel_url: new URL('/pinchin?checkout=cancelled', baseUrl).toString(),
      metadata: {
        paymentFlow: 'pinchin',
        userId: uid,
        itemId: item.id,
        baseAmountCents: String(item.amountCents),
        processingFeeCents: String(feeCents),
      },
    }, { idempotencyKey: `pinchin-card-${uid}-${paymentAttemptId}` });
    if (!session.url) {
      throw new functions.https.HttpsError('internal', 'Stripe did not return a checkout URL.');
    }
    return { url: session.url };
  } catch (error) {
    console.error('[PINCHIN] Card checkout failed:', error);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'Unable to start PinchIn card checkout.');
  }
});

export const createPinchInBankPaymentIntent = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in to pay from a linked bank.');
  }
  if (!stripe) {
    throw new functions.https.HttpsError('failed-precondition', 'Stripe bank payments are not configured.');
  }
  const item = getPinchInItem(request.data?.itemId);
  const bankId = typeof request.data?.bankId === 'string' ? request.data.bankId.trim() : '';
  const billingName = typeof request.data?.billingName === 'string' ? request.data.billingName.trim() : '';
  const paymentAttemptId = typeof request.data?.paymentAttemptId === 'string' ? request.data.paymentAttemptId : '';
  if (!item || !bankId || !billingName || !isUuid(paymentAttemptId) || request.data?.achAuthorized !== true) {
    throw new functions.https.HttpsError('invalid-argument', 'Select a contribution and bank, enter the account holder name, and authorize the debit.');
  }
  const ipAddress = request.rawRequest.ip;
  const userAgent = request.rawRequest.get('user-agent');
  if (!ipAddress || !userAgent) {
    throw new functions.https.HttpsError('failed-precondition', 'Unable to record the required ACH authorization details.');
  }
  try {
    const { customerId, accountId } = await getPaymentBank(request.auth.uid, bankId);
    const intent = await stripe.paymentIntents.create({
      amount: item.amountCents,
      currency: 'usd',
      customer: customerId,
      payment_method_data: {
        type: 'us_bank_account',
        us_bank_account: { financial_connections_account: accountId },
        billing_details: {
          name: billingName,
          ...(typeof request.auth.token.email === 'string' ? { email: request.auth.token.email } : {}),
        },
      },
      confirm: true,
      mandate_data: {
        customer_acceptance: {
          type: 'online',
          online: { ip_address: ipAddress, user_agent: userAgent },
        },
      },
      description: `PinchIn: ${item.name}`,
      metadata: {
        paymentFlow: 'pinchin',
        firebaseUid: request.auth.uid,
        itemId: item.id,
        paymentAttemptId,
      },
    }, { idempotencyKey: `pinchin-bank-${request.auth.uid}-${paymentAttemptId}` });
    if (intent.status !== 'succeeded' && intent.status !== 'processing') {
      throw new functions.https.HttpsError('failed-precondition', `Stripe could not complete the bank payment (status: ${intent.status}).`);
    }
    return { success: true, paymentIntentId: intent.id, status: intent.status };
  } catch (error) {
    console.error('[PINCHIN] Bank payment failed:', error);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'Unable to process the PinchIn bank payment.');
  }
});

export const issueEntitySponsorshipCode = functions.https.onCall(async (request) => {
  const sponsorUid = request.auth?.uid;
  if (!sponsorUid) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in as the entity sponsor to issue a code.');
  }
  if (!stripe) {
    throw new functions.https.HttpsError('failed-precondition', 'Stripe is not configured for entity sponsorship.');
  }

  const bankId = typeof request.data?.bankId === 'string' ? request.data.bankId.trim() : '';
  const billingName = typeof request.data?.billingName === 'string' ? request.data.billingName.trim() : '';
  const amountUsd = Number(request.data?.amountUsd);
  const maxRedemptions = Number(request.data?.maxRedemptions);
  const issuanceId = typeof request.data?.issuanceId === 'string' ? request.data.issuanceId : '';
  if (
    !bankId ||
    !billingName ||
    !Number.isFinite(amountUsd) ||
    amountUsd < 5 ||
    amountUsd > 10000 ||
    !Number.isSafeInteger(maxRedemptions) ||
    maxRedemptions < 1 ||
    maxRedemptions > 100 ||
    !isUuid(issuanceId) ||
    request.data?.mandateAuthorized !== true
  ) {
    throw new functions.https.HttpsError('invalid-argument', 'Provide a linked bank, valid sponsorship limits, and ACH authorization.');
  }

  const amountCents = Math.round(amountUsd * 100);
  const totalCapCents = amountCents * maxRedemptions;
  if (!Number.isSafeInteger(amountCents) || !Number.isSafeInteger(totalCapCents) || totalCapCents > 100_000_000) {
    throw new functions.https.HttpsError('invalid-argument', 'The total sponsorship limit is above the supported maximum.');
  }

  const ipAddress = request.rawRequest.ip;
  const userAgent = request.rawRequest.get('user-agent');
  if (!ipAddress || !userAgent) {
    throw new functions.https.HttpsError('failed-precondition', 'Unable to record the sponsor’s ACH authorization.');
  }

  const sponsorRef = db.collection('users').doc(sponsorUid);
  const sponsorDoc = await sponsorRef.get();
  const sponsorData = sponsorDoc.data() ?? {};
  const entityRegistration = await db.collection('0110_entities').doc(sponsorUid).get();
  if (!entityRegistration.exists || entityRegistration.data()?.status !== 'ACTIVE_DOMAIN') {
    throw new functions.https.HttpsError('permission-denied', 'An active entity registration is required to issue sponsor codes.');
  }

  const linkedBanks = Array.isArray(sponsorData.linkedBanks) ? sponsorData.linkedBanks : [];
  const bank = linkedBanks.find(
    (linkedBank: Record<string, unknown>) =>
      linkedBank.id === bankId && linkedBank.status === 'active'
  );
  const customerId = sponsorData.stripeCustomerId;
  if (
    !bank ||
    typeof bank.accountId !== 'string' ||
    !bank.accountId.startsWith('fca_') ||
    typeof bank.sessionId !== 'string' ||
    typeof customerId !== 'string' ||
    !customerId
  ) {
    throw new functions.https.HttpsError('failed-precondition', 'Select a verified Stripe-linked sponsor bank.');
  }

  const financialSession = await stripe.financialConnections.sessions.retrieve(bank.sessionId);
  if (
    financialSession.account_holder?.customer !== customerId ||
    !financialSession.permissions.includes('payment_method') ||
    !financialSession.accounts?.data?.some((account) => account.id === bank.accountId)
  ) {
    throw new functions.https.HttpsError('failed-precondition', 'Relink this bank with payment access before issuing a code.');
  }

  const issuanceRef = db.collection('entity_sponsorship_issuances').doc(`${sponsorUid}_${issuanceId}`);
  try {
    await issuanceRef.create({
      entityId: sponsorUid,
      status: 'CREATING',
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    console.error('[ENTITY_SPONSORSHIP] Duplicate issuance request:', error);
    throw new functions.https.HttpsError('already-exists', 'This issuance request has already been processed. Start a new issuance to create another code.');
  }

  try {
    const setupIntent = await stripe.setupIntents.create(
      {
        customer: customerId,
        usage: 'off_session',
        payment_method_data: {
          type: 'us_bank_account',
          us_bank_account: { financial_connections_account: bank.accountId },
          billing_details: {
            name: billingName,
            ...(typeof request.auth?.token.email === 'string' ? { email: request.auth.token.email } : {}),
          },
        },
        confirm: true,
        mandate_data: {
          customer_acceptance: {
            type: 'online',
            online: { ip_address: ipAddress, user_agent: userAgent },
          },
        },
        metadata: {
          firebaseUid: sponsorUid,
          setupPurpose: 'entity_sponsorship',
          issuanceId,
          maxPerRedemptionCents: String(amountCents),
          maxRedemptions: String(maxRedemptions),
          totalSponsorshipCapCents: String(totalCapCents),
        },
      },
      { idempotencyKey: `entity-sponsor-setup-${sponsorUid}-${issuanceId}` }
    );

    if (setupIntent.status !== 'succeeded' || typeof setupIntent.payment_method !== 'string') {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Stripe could not authorize the sponsor bank for future code redemptions.'
      );
    }

    const code = `SPON-${randomBytes(8).toString('hex').toUpperCase()}`;
    const codeHash = hashSponsorshipCode(code);
    await db.runTransaction(async (transaction) => {
      transaction.create(db.collection('entity_sponsorship_codes').doc(codeHash), {
        entityId: sponsorUid,
        stripeCustomerId: customerId,
        paymentMethodId: setupIntent.payment_method as string,
        amountCents,
        maxRedemptions,
        redemptionCount: 0,
        active: true,
        createdAt: FieldValue.serverTimestamp(),
      });
      transaction.update(issuanceRef, {
        codeHash,
        setupIntentId: setupIntent.id,
        status: 'ISSUED',
        issuedAt: FieldValue.serverTimestamp(),
      });
    });

    return { success: true, code, amountCents, maxRedemptions };
  } catch (error) {
    console.error('[ENTITY_SPONSORSHIP] Failed to issue sponsor code:', error);
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    throw new functions.https.HttpsError('internal', 'Unable to issue the entity sponsorship code.', error);
  }
});

export const redeemEntitySponsorshipCode = functions.https.onCall(async (request) => {
  const targetUid = request.auth?.uid;
  if (!targetUid) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in before redeeming an entity sponsor code.');
  }
  if (!stripe) {
    throw new functions.https.HttpsError('failed-precondition', 'Stripe is not configured for entity sponsorship.');
  }

  const code = typeof request.data?.code === 'string' ? request.data.code.trim() : '';
  const memberCount = Number(request.data?.memberCount);
  const redemptionId = typeof request.data?.redemptionId === 'string' ? request.data.redemptionId : '';
  if (!code || !Number.isSafeInteger(memberCount) || memberCount < 1 || !isUuid(redemptionId)) {
    throw new functions.https.HttpsError('invalid-argument', 'Enter a valid sponsor code and member count.');
  }

  const amountCents = 500 + memberCount * 500;
  if (!Number.isSafeInteger(amountCents) || amountCents > 99_999_999) {
    throw new functions.https.HttpsError('invalid-argument', 'The grounding amount is outside the supported range.');
  }

  const codeHash = hashSponsorshipCode(code);
  const codeRef = db.collection('entity_sponsorship_codes').doc(codeHash);
  const redemptionRef = db.collection('entity_sponsorship_redemptions').doc(redemptionId);
  const targetRef = db.collection('users').doc(targetUid);

  const reservation = await db.runTransaction(async (transaction) => {
    const [codeSnapshot, redemptionSnapshot, targetSnapshot] = await Promise.all([
      transaction.get(codeRef),
      transaction.get(redemptionRef),
      transaction.get(targetRef),
    ]);

    if (redemptionSnapshot.exists) {
      const redemption = redemptionSnapshot.data();
      if (redemption?.targetUid !== targetUid || redemption?.codeHash !== codeHash) {
        throw new functions.https.HttpsError('already-exists', 'That redemption ID is already in use.');
      }
      if (redemption.status === 'PROCESSING' || redemption.status === 'SUCCEEDED') {
        return { alreadyRedeemed: true, paymentIntentId: redemption.paymentIntentId as string | undefined, status: redemption.status as string };
      }
      throw new functions.https.HttpsError('failed-precondition', 'This redemption attempt failed. Start a new redemption attempt.');
    }

    const targetData = targetSnapshot.data();
    const targetBanks = Array.isArray(targetData?.linkedBanks) ? targetData.linkedBanks : [];
    if (targetBanks.some((bank: Record<string, unknown>) => bank.status === 'active')) {
      throw new functions.https.HttpsError('failed-precondition', 'Sponsorship codes are for nodes without a linked bank account.');
    }
    if (targetData?.iowb?.isGrounded === true) {
      throw new functions.https.HttpsError('failed-precondition', 'This node is already grounded.');
    }

    const sponsorship = codeSnapshot.data();
    if (!codeSnapshot.exists || !sponsorship?.active) {
      throw new functions.https.HttpsError('not-found', 'This entity sponsorship code is invalid or inactive.');
    }
    if (sponsorship.entityId === targetUid) {
      throw new functions.https.HttpsError('failed-precondition', 'An entity cannot redeem its own sponsorship code.');
    }
    if (sponsorship.amountCents < amountCents) {
      throw new functions.https.HttpsError('failed-precondition', 'This sponsor code does not cover the full grounding amount.');
    }
    if (sponsorship.redemptionCount >= sponsorship.maxRedemptions) {
      throw new functions.https.HttpsError('resource-exhausted', 'This entity sponsorship code has reached its redemption limit.');
    }

    transaction.update(codeRef, { redemptionCount: sponsorship.redemptionCount + 1 });
    transaction.create(redemptionRef, {
      codeHash,
      entityId: sponsorship.entityId,
      targetUid,
      amountCents,
      status: 'RESERVED',
      createdAt: FieldValue.serverTimestamp(),
    });
    return {
      alreadyRedeemed: false,
      entityId: sponsorship.entityId as string,
      stripeCustomerId: sponsorship.stripeCustomerId as string,
      paymentMethodId: sponsorship.paymentMethodId as string,
    };
  });

  if (reservation.alreadyRedeemed) {
    return {
      success: true,
      paymentIntentId: reservation.paymentIntentId,
      status: reservation.status === 'SUCCEEDED' ? 'succeeded' : 'processing',
    };
  }

  let intent: Stripe.PaymentIntent;
  try {
    intent = await stripe.paymentIntents.create(
      {
        amount: amountCents,
        currency: 'usd',
        customer: reservation.stripeCustomerId,
        payment_method: reservation.paymentMethodId,
        confirm: true,
        off_session: true,
        description: 'Entity-sponsored node grounding',
        metadata: {
          paymentFlow: 'entity_sponsorship',
          entityId: reservation.entityId,
          targetUid,
          codeHash,
          redemptionId,
          baseAmountCents: String(amountCents),
          memberCount: String(memberCount),
          fundingMode: request.data?.fundingMode === 'invitee' ? 'invitee' : 'grounding',
        },
      },
      { idempotencyKey: `entity-sponsor-redemption-${redemptionId}` }
    );
  } catch (error) {
    console.error('[ENTITY_SPONSORSHIP] Failed to redeem sponsor code:', error);
    await db.runTransaction(async (transaction) => {
      const [redemptionSnapshot, codeSnapshot] = await Promise.all([
        transaction.get(redemptionRef),
        transaction.get(codeRef),
      ]);
      if (redemptionSnapshot.data()?.status === 'RESERVED' && codeSnapshot.exists) {
        transaction.update(codeRef, { redemptionCount: FieldValue.increment(-1) });
        transaction.update(redemptionRef, {
          status: 'FAILED',
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    });
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    throw new functions.https.HttpsError('internal', 'The sponsor payment could not be processed.', error);
  }

  if (intent.status !== 'succeeded' && intent.status !== 'processing') {
    await db.runTransaction(async (transaction) => {
      const [redemption, codeSnapshot] = await Promise.all([
        transaction.get(redemptionRef),
        transaction.get(codeRef),
      ]);
      if (redemption.data()?.status === 'RESERVED' && codeSnapshot.exists) {
        transaction.update(codeRef, { redemptionCount: FieldValue.increment(-1) });
        transaction.update(redemptionRef, {
          status: 'FAILED',
          paymentIntentId: intent.id,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    });
    throw new functions.https.HttpsError(
      'failed-precondition',
      `The sponsor payment could not be completed (status: ${intent.status}).`
    );
  }

  try {
    await db.runTransaction(async (transaction) => {
      const redemption = await transaction.get(redemptionRef);
      if (!redemption.exists || redemption.data()?.status === 'FAILED') {
        throw new functions.https.HttpsError('failed-precondition', 'This sponsorship payment could not be completed.');
      }
      transaction.update(redemptionRef, {
        paymentIntentId: intent.id,
        ...(redemption.data()?.status === 'RESERVED' ? { status: 'PROCESSING' } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      });
    });
  } catch (error) {
    console.error('[ENTITY_SPONSORSHIP] Payment created but redemption update failed:', error);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', 'The sponsor payment was created but redemption status could not be updated.', error);
  }

  return {
    success: true,
    paymentIntentId: intent.id,
    status: 'processing',
  };
});

export const disconnectFinancialAccount = functions.https.onCall(async (request) => {
  if (!request.auth?.uid) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication is required to disconnect a bank link.');
  }

  const { bankId, accountId } = request.data ?? {};
  if (!bankId && !accountId) {
    throw new functions.https.HttpsError('invalid-argument', 'A bank identifier is required.');
  }

  const userRef = db.collection('users').doc(request.auth.uid);
  const userDoc = await userRef.get();
  const existingBanks = Array.isArray(userDoc.data()?.linkedBanks) ? userDoc.data()?.linkedBanks : [];
  const nextBanks = existingBanks.filter((bank: Record<string, unknown>) => {
    if (bankId && bank.id !== bankId) {
      return true;
    }
    if (accountId && bank.accountId !== accountId) {
      return true;
    }
    return false;
  });

  await userRef.set({ linkedBanks: nextBanks }, { merge: true });

  return {
    success: true,
    disconnected: true,
    bankId: bankId ?? accountId ?? null,
  };
});
