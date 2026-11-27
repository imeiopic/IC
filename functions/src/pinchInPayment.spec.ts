// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  retrieveSession: vi.fn(),
  createPayment: vi.fn(),
  createCheckout: vi.fn(),
}));
vi.mock('firebase-admin/app', () => ({ getApps: () => [{}], initializeApp: vi.fn() }));
vi.mock('firebase-admin/firestore', () => ({
  getFirestore: () => ({
    collection: () => ({ doc: () => ({ get: mocks.getUser }) }),
  }),
  FieldValue: { serverTimestamp: vi.fn() },
}));
vi.mock('firebase-functions', () => ({
  https: {
    onCall: (handler: unknown) => handler,
    HttpsError: class HttpsError extends Error {
      constructor(public code: string, message: string) { super(message); }
    },
  },
}));
vi.mock('stripe', () => ({
  default: vi.fn(function () {
    return {
      financialConnections: { sessions: { retrieve: mocks.retrieveSession } },
      paymentIntents: { create: mocks.createPayment },
      checkout: { sessions: { create: mocks.createCheckout } },
    };
  }),
}));

let pay: (request: unknown) => Promise<unknown>;
let checkout: (request: unknown) => Promise<unknown>;
const request = {
  auth: { uid: 'user-1', token: { email: 'user@example.test' } },
  data: {
    itemId: 'coffee',
    bankId: 'bank-1',
    billingName: 'Account Holder',
    achAuthorized: true,
    paymentAttemptId: 'c90928d2-8b10-4e8d-a3b6-a91b18719164',
    amount: 1,
  },
  rawRequest: { ip: '127.0.0.1', get: () => 'test-agent' },
};

beforeAll(async () => {
  vi.stubEnv('STRIPE_SECRET_KEY', 'test-key');
  vi.stubEnv('FRONTEND_URL', 'https://example.test');
  const module = await import('./bankLinking');
  pay = module.createPinchInBankPaymentIntent as unknown as typeof pay;
  checkout = module.createPinchInCardCheckoutSession as unknown as typeof checkout;
});

afterAll(() => vi.unstubAllEnvs());

describe('PinchIn ACH payment', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getUser.mockResolvedValue({
      data: () => ({
        stripeCustomerId: 'cus_123',
        linkedBanks: [
          { id: 'bank-1', status: 'active', accountId: 'fca_123', sessionId: 'fcsess_123' },
          { id: 'bank-2', status: 'active', accountId: 'fca_other', sessionId: 'fcsess_other' },
        ],
      }),
    });

    mocks.retrieveSession.mockResolvedValue({
      account_holder: { customer: 'cus_123' },
      permissions: ['payment_method'],
      accounts: { data: [{ id: 'fca_123' }] },
    });
    mocks.createPayment.mockResolvedValue({ id: 'pi_123', status: 'processing' });
  });

  it('charges the selected verified account the server catalog amount without a card fee', async () => {
    await expect(pay(request)).resolves.toEqual({ success: true, paymentIntentId: 'pi_123', status: 'processing' });
    expect(mocks.retrieveSession).toHaveBeenCalledWith('fcsess_123');
    expect(mocks.createPayment).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 1000,
        payment_method_data: expect.objectContaining({
          us_bank_account: { financial_connections_account: 'fca_123' },
        }),
        metadata: expect.objectContaining({ paymentFlow: 'pinchin', itemId: 'coffee' }),
      }),
      { idempotencyKey: `pinchin-bank-user-1-${request.data.paymentAttemptId}` },
    );
  });

  it('rejects missing authorization and unverified account ownership', async () => {
    await expect(pay({ ...request, data: { ...request.data, achAuthorized: false } }))
      .rejects.toThrow('authorize');
    mocks.retrieveSession.mockResolvedValue({
      account_holder: { customer: 'cus_someone_else' },
      permissions: ['payment_method'],
      accounts: { data: [{ id: 'fca_123' }] },
    });
    await expect(pay(request)).rejects.toThrow('Relink');
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });
});

describe('PinchIn card checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createCheckout.mockResolvedValue({ id: 'cs_123', url: 'https://checkout.stripe.test/session' });
  });

  it.each([
    ['coffee', 1000, 15],
    ['lunch', 2000, 30],
    ['dinner', 5000, 75],
    ['night-out', 10000, 150],
  ])('charges the catalog amount and 1.5%% fee for %s', async (itemId, amount, fee) => {
    await expect(checkout({ ...request, data: { ...request.data, itemId } }))
      .resolves.toEqual({ url: 'https://checkout.stripe.test/session' });
    expect(mocks.createCheckout).toHaveBeenCalledWith(
      expect.objectContaining({
        allowed_payment_method_types: ['card'],
        line_items: [
          expect.objectContaining({ price_data: expect.objectContaining({ unit_amount: amount }) }),
          expect.objectContaining({ price_data: expect.objectContaining({ unit_amount: fee }) }),
        ],
        metadata: expect.objectContaining({ paymentFlow: 'pinchin', userId: 'user-1', itemId }),
        success_url: 'https://example.test/pinchin?checkout=returned',
        cancel_url: 'https://example.test/pinchin?checkout=cancelled',
      }),
      { idempotencyKey: `pinchin-card-user-1-${request.data.paymentAttemptId}` },
    );
  });

  it('rejects invalid items and unauthenticated users', async () => {
    await expect(checkout({ ...request, data: { ...request.data, itemId: 'unknown' } }))
      .rejects.toThrow('valid contribution');
    await expect(checkout({ ...request, auth: null })).rejects.toThrow('Sign in');
    expect(mocks.createCheckout).not.toHaveBeenCalled();
  });
});
