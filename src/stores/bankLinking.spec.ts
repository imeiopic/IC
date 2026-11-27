import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useBankLinkingStore } from './bankLinking';

const createFinancialSession = vi.fn();
const verifyFinancialSession = vi.fn();

vi.mock('firebase/functions', () => ({
  getFunctions: () => ({}),
  httpsCallable: (_functions: unknown, name: string) => {
    if (name === 'createFinancialSession') return createFinancialSession;
    if (name === 'verifyFinancialSession') return verifyFinancialSession;
    return vi.fn();
  },
}));

describe('useBankLinkingStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    vi.clearAllMocks();

    createFinancialSession.mockResolvedValue({
      data: { success: true, clientSecret: 'client-secret' },
    });
    verifyFinancialSession.mockResolvedValue({
      data: { success: true, accountId: 'acct_123' },
    });
  });

  it('stores the direct bank link without a Stripe session', async () => {
    const store = useBankLinkingStore();

    await store.initiateBankLink({ id: 'chase', name: 'Chase' }, 'user-123');

    expect(createFinancialSession).not.toHaveBeenCalled();
    expect(verifyFinancialSession).not.toHaveBeenCalled();
    expect(store.linkedBanks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'chase', name: 'Chase', status: 'active' }),
      ])
    );
    expect(store.isBankLinked).toBe(true);
    expect(store.bankLinkingSuccess).toContain('direct bank transfer');
  });

  it('clears the matching status when a success or error message is set', () => {
    const store = useBankLinkingStore();

    store.setBankLinkingError('Bank connection failed');
    expect(store.bankLinkingError).toBe('Bank connection failed');
    expect(store.bankLinkingSuccess).toBeNull();

    store.setBankLinkingSuccess('Bank connected');
    expect(store.bankLinkingSuccess).toBe('Bank connected');
    expect(store.bankLinkingError).toBeNull();
  });
});
