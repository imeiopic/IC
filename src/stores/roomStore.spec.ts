import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { useRoomStore } from './roomStore';

describe('useRoomStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('treats the current user as the host when their id matches the room host', () => {
    const store = useRoomStore();
    store.setLocalUserId('user-42');
    store.hostId = 'user-42';

    expect(store.isHost).toBe(true);
  });

  it('tracks subscription lifecycle and clears loading state', () => {
    const store = useRoomStore();

    store.subscribeToPresence();
    expect(store.isSubscribed).toBe(true);
    expect(store.isLoading).toBe(false);

    store.unsubscribeFromPresence();
    expect(store.isSubscribed).toBe(false);
  });
});
