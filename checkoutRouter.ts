import express from 'express';
import Stripe from 'stripe';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const router = express.Router();
const firebaseApp = getApps().length ? getApps()[0] : initializeApp();
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || '';
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;
const isProductionEnvironment = process.env.NODE_ENV === 'production';

const getFrontendBaseUrl = () => {
  const configuredBase = process.env.FRONTEND_URL || process.env.APP_URL || process.env.PLATFORM_DOMAIN || 'http://localhost:3000';
  return configuredBase.replace(/\/$/, '');
};

const getCheckoutCallbackUrls = () => {
  const frontendBase = getFrontendBaseUrl();
  return {
    success: process.env.CHECKOUT_SUCCESS_URL || `${frontendBase}/api/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel: process.env.CHECKOUT_CANCEL_URL || `${frontendBase}/api/checkout/cancel`,
  };
};

router.get('/success', async (req: express.Request, res: express.Response) => {
  const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id : undefined;
  const frontendBase = getFrontendBaseUrl();
  const successUrl = new URL(`${frontendBase}/`);
  successUrl.searchParams.set('status', 'success');
  if (sessionId) {
    successUrl.searchParams.set('session_id', sessionId);
  }
  return res.redirect(successUrl.toString());
});

router.get('/cancel', async (_req: express.Request, res: express.Response) => {
  const frontendBase = getFrontendBaseUrl();
  return res.redirect(`${frontendBase}/?status=cancelled`);
});

router.post('/create-session', async (req: express.Request, res: express.Response) => {
  const { priceId, paymentLinkUrl, userId, fundingMode, memberCount, amount, currency, paymentMethod, paymentAttemptId, groupId, groupName, entryModel, platformModel } = req.body || {};
  const directPaymentLink = (typeof paymentLinkUrl === 'string' ? paymentLinkUrl.trim() : '').replace(/\s+$/, '');
  const isCardCheckout = paymentMethod === 'card';
  const parsedMemberCount = Number(memberCount);
  const numericAmount = Number(amount);
  const hasCustomAmount = Number.isFinite(numericAmount) && numericAmount > 0;
  const normalizedCurrency = typeof currency === 'string' && currency.trim() ? currency.trim().toLowerCase() : 'usd';
  const customAmountCents = hasCustomAmount ? Math.round(numericAmount * 100) : 0;

  if ((!priceId && !directPaymentLink && !isCardCheckout && !hasCustomAmount) || (isCardCheckout && (
    typeof userId !== 'string' ||
    !userId ||
    typeof paymentAttemptId !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(paymentAttemptId) ||
    !Number.isSafeInteger(parsedMemberCount) ||
    parsedMemberCount < 1 ||
    (!priceId && !hasCustomAmount)
  ))) {
    return res.status(400).json({ error: 'MISSING_PRICE_PARAMETER' });
  }

  if (isCardCheckout && directPaymentLink) {
    return res.status(400).json({ error: 'CARD_CHECKOUT_REQUIRES_STRIPE_SESSION' });
  }

  if (isCardCheckout) {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
    if (!token && userId !== 'anonymous') {
      return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
    }

    if (userId !== 'anonymous') {
      try {
        const authenticatedUser = await getAuth(firebaseApp).verifyIdToken(token);
        if (authenticatedUser.uid !== userId) {
          return res.status(403).json({ error: 'USER_ID_MISMATCH' });
        }
      } catch {
        return res.status(401).json({ error: 'INVALID_AUTHENTICATION' });
      }
    }
  }

  const groundingAmountCents = isCardCheckout && !hasCustomAmount ? 500 + parsedMemberCount * 500 : customAmountCents;
  const cardFeeCents = isCardCheckout && !hasCustomAmount ? Math.round((groundingAmountCents * 15) / 1000) : 0;
  if (isCardCheckout && (!Number.isSafeInteger(groundingAmountCents) || groundingAmountCents + cardFeeCents > 99_999_999)) {
    return res.status(400).json({ error: 'INVALID_GROUNDING_AMOUNT' });
  }

  try {
    if (directPaymentLink) {
      return res.status(200).json({ url: directPaymentLink, sessionId: null, paymentLinkUrl: directPaymentLink, directPaymentLink: true });
    }

    if (!stripe) {
      if (isProductionEnvironment) {
        return res.status(503).json({
          error: 'STRIPE_NOT_CONFIGURED',
          message: 'Stripe is not configured for this production environment.',
        });
      }

      const fallbackSessionId = `mock_checkout_${Date.now()}`;
      const baseUrl = getFrontendBaseUrl();
      const url = `${baseUrl}/?status=success&session_id=${fallbackSessionId}`;
      return res.status(200).json({ url, sessionId: fallbackSessionId, mock: true });
    }

    const callbackUrls = getCheckoutCallbackUrls();
    const successUrl = callbackUrls.success;
    const cancelUrl = callbackUrls.cancel;
    const lineItems = isCardCheckout && hasCustomAmount
      ? [{
          price_data: {
            currency: normalizedCurrency,
            product_data: { name: typeof groupName === 'string' && groupName.trim() ? `${groupName.trim()} group entry` : 'Group entry' },
            unit_amount: groundingAmountCents,
          },
          quantity: 1,
        }]
      : isCardCheckout
        ? [
            {
              price_data: {
                currency: 'usd',
                product_data: { name: 'Grounding payment' },
                unit_amount: groundingAmountCents,
              },
              quantity: 1,
            },
            {
              price_data: {
                currency: 'usd',
                product_data: { name: 'Credit/debit card processing fee (1.5%)' },
                unit_amount: cardFeeCents,
              },
              quantity: 1,
            },
          ]
        : [{ price: priceId, quantity: 1 }];

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      ...(isCardCheckout ? { payment_method_types: ['card'] as const } : {}),
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: req.body?.customerEmail,
      metadata: {
        userId: userId || 'anonymous',
        fundingMode: fundingMode || 'grounding',
        memberCount: String(memberCount || 1),
        amount: String(hasCustomAmount ? numericAmount : (isCardCheckout ? groundingAmountCents : amount || 0)),
        currency: normalizedCurrency,
        paymentFlow: hasCustomAmount ? 'group-entry' : (isCardCheckout ? 'grounding' : 'unspecified'),
        paymentMethod: isCardCheckout ? 'card' : 'unspecified',
        baseAmountCents: String(groundingAmountCents),
        processingFeeCents: String(cardFeeCents),
        groupId: typeof groupId === 'string' ? groupId : '',
        groupName: typeof groupName === 'string' ? groupName : '',
        entryModel: typeof entryModel === 'string' ? entryModel : '',
        platformModel: typeof platformModel === 'string' ? platformModel : '',
        ...(priceId ? { priceId } : {}),
      },
    }, isCardCheckout ? { idempotencyKey: `checkout-${paymentAttemptId || userId || 'anon'}-${Date.now()}` } : undefined);

    return res.status(200).json({
      url: session.url,
      sessionId: session.id,
      ...(isCardCheckout
        ? {
            amountCents: groundingAmountCents,
            processingFeeCents: cardFeeCents,
            totalCents: groundingAmountCents + cardFeeCents,
          }
        : {}),
    });
  } catch (error: any) {
    console.error('STRIPE_BUS_FAULT:', error);
    return res.status(500).json({ error: 'GATEWAY_HANDSHAKE_FAILED', details: error.message });
  }
});

export default router;