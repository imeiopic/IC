// src/stores/resonanceStore.ts
import { defineStore } from 'pinia';

export const useResonanceStore = defineStore('resonance', {
  state: () => ({
    activeNodeAddress: null as string | null,
    currentJitter: 0,
    isGrounded: false
  }),
  actions: {
    groundNode(address: string) {
      this.activeNodeAddress = address;
      this.isGrounded = true;
    }
  }
});