import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import type { MarketItem } from './marketStore';

const firestoreMocks = vi.hoisted(() => ({
  runTransaction: vi.fn(),
  transactionGet: vi.fn(),
  transactionUpdate: vi.fn(),
  transactionSet: vi.fn(),
}));

vi.mock('@/firebase', () => ({ db: {} }));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn((_db, path) => ({ path })),
  query: vi.fn(),
  where: vi.fn(),
  onSnapshot: vi.fn(),
  runTransaction: firestoreMocks.runTransaction,
  doc: vi.fn((parent, ...segments) => ({
    path: segments.length ? segments.join('/') : `${parent.path}/new`,
  })),
  serverTimestamp: vi.fn(() => 'server-time'),
}));

import { useMarketStore } from './marketStore';

describe('marketplace payment acceptance', () => {
  const item: MarketItem = {
    id: 'item-1',
    name: 'Test item',
    price: 10,
    sellerID: 'seller-1',
    category: 'test',
    description: 'Test listing',
  };
  let buyerData: Record<string, any>;
  let sellerData: Record<string, any>;

  beforeEach(() => {
    setActivePinia(createPinia());
    firestoreMocks.runTransaction.mockReset();
    firestoreMocks.transactionGet.mockReset();
    firestoreMocks.transactionUpdate.mockReset();
    firestoreMocks.transactionSet.mockReset();
    buyerData = { iowb: { balance: 20 } };
    sellerData = { iowb: { balance: 5 } };

    firestoreMocks.transactionGet.mockImplementation(async (ref: { path: string }) => ({
      data: () => ref.path === 'users/buyer-1' ? buyerData : sellerData,
    }));
    firestoreMocks.runTransaction.mockImplementation(async (_db, callback) => callback({
      get: firestoreMocks.transactionGet,
      update: firestoreMocks.transactionUpdate,
      set: firestoreMocks.transactionSet,
    }));
  });

  it('settles IO$ purchases for entities using the default IO-only policy', async () => {
    const store = useMarketStore();

    await store.executePurchase(item, 'buyer-1');

    expect(firestoreMocks.transactionUpdate).toHaveBeenCalledTimes(2);
    expect(firestoreMocks.transactionSet).toHaveBeenCalledTimes(1);
  });

  it('requires both linked fiat banks and blocks in-app settlement for fiat-only entities', async () => {
    const store = useMarketStore();
    sellerData.paymentAcceptance = 'FIAT_BANK_TRANSFER_ONLY';

    await expect(store.executePurchase(item, 'buyer-1')).rejects.toThrow('Both parties must have a linked fiat bank account');
    expect(firestoreMocks.transactionUpdate).not.toHaveBeenCalled();

    buyerData.linkedBanks = [{ status: 'active', accountId: 'buyer-account' }];
    sellerData.linkedBanks = [{ status: 'active', accountId: 'seller-account' }];

    await expect(store.executePurchase(item, 'buyer-1')).rejects.toThrow('Complete the USD transfer with your bank');
    expect(firestoreMocks.transactionUpdate).not.toHaveBeenCalled();
  });
});
