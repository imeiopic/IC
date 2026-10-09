import express from 'express';

const router = express.Router();

router.post('/create-session', async (req: express.Request, res: express.Response) => {
  const { priceId } = req.body;

  if (!priceId) {
    return res.status(400).json({ error: 'MISSING_PRICE_PARAMETER' });
  }

  try {
    const sessionId = `mock_checkout_${Date.now()}`;
    const baseUrl = process.env.PLATFORM_DOMAIN || 'http://localhost:3000';
    const url = `${baseUrl}/mesh/hydration-success?session_id=${sessionId}`;

    return res.status(200).json({ url, sessionId });
  } catch (error: any) {
    console.error('STRIPE_BUS_FAULT:', error);
    return res.status(500).json({ error: 'GATEWAY_HANDSHAKE_FAILED', details: error.message });
  }
});

export default router;