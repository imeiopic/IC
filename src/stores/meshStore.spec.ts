import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useMeshStore, MutationTypes } from './meshStore';

describe('useMeshStore bank-link mutations', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('updates mesh state when a bank connection mutation is applied', () => {
    const store = useMeshStore();
    store.activeThreads = 0;
    store.velocity = 1.0;

    store.applyMutation({
      type: MutationTypes.BANK_CONNECTION_ESTABLISHED,
      payload: { bankId: 'chase' },
      sequenceId: 1,
      targetThread: 1,
      timestamp: Date.now(),
    });

    expect(store.state).toBe('ACTIVE');
    expect(store.activeThreads).toBe(1);
    expect(store.velocity).toBeGreaterThan(1.0);
  });
});
