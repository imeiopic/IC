import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

const { updateDocMock, incrementMock } = vi.hoisted(() => ({
  updateDocMock: vi.fn(),
  incrementMock: vi.fn((value: number) => ({ __increment: value })),
}));

vi.mock('@/firebase', () => ({
  db: {},
  auth: {},
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  onSnapshot: vi.fn(),
  doc: vi.fn((...segments: string[]) => ({ path: segments.join('/') })),
  updateDoc: updateDocMock,
  serverTimestamp: vi.fn(() => 'server-time'),
  increment: incrementMock,
}));

import { useOrderTakerStore } from './orderTakerStore';

describe('useOrderTakerStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    updateDocMock.mockReset();
    incrementMock.mockReset();
  });

  it('grounds an order by marking it grounded and updating the ledger balance', async () => {
    const store = useOrderTakerStore();

    await store.groundOrder('order-1', 25, 'entity-1');

    expect(updateDocMock).toHaveBeenCalledTimes(2);
    expect(updateDocMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('entities/entity-1/orders/order-1') }),
      expect.objectContaining({ status: 'GROUNDED' })
    );
    expect(updateDocMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: expect.stringContaining('users/entity-1') }),
      expect.objectContaining({ 'iowb.balance': { __increment: 25 } })
    );
    expect(store.isProcessing).toBe(false);
  });
});
