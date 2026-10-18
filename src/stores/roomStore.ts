import { defineStore } from 'pinia';

export interface IPeer {
  id: string;
  name: string;
  hasIopic: boolean;
  invited: boolean;
}

interface RoomState {
  id: string;
  roomName: string;
  hostId: string;
  peers: IPeer[];
  isInviting: boolean;
  invitationError: string | null;
  isLoading: boolean;
  isSubscribed: boolean;
  localUserId: string | null;
}

export const useRoomStore = defineStore('room', {
  state: (): RoomState => ({
    id: 'ROOM_NEXUS_01',
    roomName: 'The Nexus Chamber',
    hostId: 'USER_CURRENT',
    peers: [],
    isInviting: false,
    invitationError: null,
    isLoading: true,
    isSubscribed: false,
    localUserId: null,
  }),

  getters: {
    isHost: (state) => (state.localUserId ? state.hostId === state.localUserId : state.hostId === 'USER_CURRENT'),
  },

  actions: {
    setLocalUserId(userId: string | null) {
      this.localUserId = userId;
    },

    async triggerGlobalInvitation() {
      this.isInviting = true;
      this.invitationError = null;
      try {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        console.log(`[ROOM_BUS] Invitation broadcast for room: ${this.id}`);
      } catch (err: unknown) {
        this.invitationError = err instanceof Error ? err.message : 'Handshake failed.';
      } finally {
        this.isInviting = false;
      }
    },

    subscribeToPresence() {
      this.isLoading = false;
      this.isSubscribed = true;
      this.invitationError = null;
      console.log(`[ROOM_BUS] Subscribing to room ${this.id} presence...`);
    },

    unsubscribeFromPresence() {
      this.isSubscribed = false;
      this.isLoading = false;
    },
  },
});