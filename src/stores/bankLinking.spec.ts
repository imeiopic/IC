import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useBankLinkingStore } from './bankLinking';

const createFinancialSession = vi.fn();
const verifyFinancialSession = vi.fn();
const collectFinancialConnectionsAccounts = vi.fn();

vi.mock('firebase/functions', () => ({
  getFunctions: () => ({}),
  httpsCallable: (_functions: unknown, name: string) => {
    if (name === 'createFinancialSession') return createFinancialSession;
    if (name === 'verifyFinancialSession') return verifyFinancialSession;
    return vi.fn();
  },
}));

vi.mock('@stripe/stripe-js', () => ({
  loadStripe: vi.fn(async () => ({
    collectFinancialConnectionsAccounts,
  })),
}));

describe('useBankLinkingStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    vi.clearAllMocks();

    createFinancialSession.mockResolvedValue({
      data: { success: true, clientSecret: 'client-secret' },
    });
    collectFinancialConnectionsAccounts.mockResolvedValue({
      error: null,
      session: { id: 'session-123' },
    });
    verifyFinancialSession.mockResolvedValue({
      data: { success: true, accountId: 'acct_123' },
    });
  });

  it('completes the Stripe financial session and stores the linked bank', async () => {
    const store = useBankLinkingStore();

    await store.initiateStripeFinancialLink('user-123', { id: 'chase', name: 'Chase' });

    expect(createFinancialSession).toHaveBeenCalled();
    expect(collectFinancialConnectionsAccounts).toHaveBeenCalledWith({
      clientSecret: 'client-secret',
    });
    expect(verifyFinancialSession).toHaveBeenCalledWith({
      sessionId: 'session-123',
      bankDetails: { id: 'chase', name: 'Chase' },
    });
    expect(store.linkedBanks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'chase', name: 'Chase', status: 'active' }),
      ])
    );
    expect(store.isBankLinked).toBe(true);
  });
});
