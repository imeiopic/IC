import { defineStore } from 'pinia';
import { db, auth } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useMeshStore } from './meshStore';

interface UserState {
  currentUser: User | null;
  userEquity: number;
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  isLoadingRole: boolean;
  userRole: string | null;
  userDisplayName: string | null;
  isGrounded: boolean;
  entityProfileLocation: { city: string; region: string; lat: number; lng: number; locality: string } | null;
  entityProfileImagePath: string | null;
  entityProfileStatus: string | null;
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    currentUser: null,
    userEquity: 0,
    isAuthenticated: false,
    isLoadingAuth: true,
    isLoadingRole: false,
    userRole: null,
    userDisplayName: null,
    isGrounded: false,
    entityProfileLocation: null,
    entityProfileImagePath: null,
    entityProfileStatus: null,
  }),

  actions: {
    // Initialize the auth listener and connect Firestore equity sync
    async initializeAuth() {
      const meshStore = useMeshStore();

      return new Promise<void>((resolve) => {
        onAuthStateChanged(auth, async (user) => {
          this.currentUser = user;
          this.isAuthenticated = !!user;
          this.isLoadingAuth = false;

          if (user) {
            this.subscribeToUserEquity(user.uid);
            this.subscribeToEntityProfile(user.uid);
            meshStore.setEntity(user.uid);
          } else {
            this.userEquity = 0;
            this.userRole = null;
            this.userDisplayName = null;
            this.isGrounded = false;
            this.entityProfileLocation = null;
            this.entityProfileImagePath = null;
            this.entityProfileStatus = null;
            meshStore.setEntity(null);
          }
          resolve();
        });
      });
    },

    // Real-time synchronization of the user's equity balance
    subscribeToUserEquity(uid: string) {
      const userRef = doc(db, 'users', uid);
      return onSnapshot(userRef, (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          this.userEquity = data.iowb?.balance || 0;
          this.userRole = data.role || 'user';
        }
      });
    },

    subscribeToEntityProfile(uid: string) {
      const profileRef = doc(db, 'entities', uid, 'profile', 'main');
      return onSnapshot(profileRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          this.userDisplayName = data.fullName || this.currentUser?.displayName || null;
          this.isGrounded = data.biometricVerified === true || data.status === 'Grounded_Node';
          this.entityProfileLocation = data.location ?? null;
          this.entityProfileImagePath = data.biometricImagePath ?? null;
          this.entityProfileStatus = data.status ?? null;
        } else {
          this.userDisplayName = this.currentUser?.displayName || null;
          this.isGrounded = false;
          this.entityProfileLocation = null;
          this.entityProfileImagePath = null;
          this.entityProfileStatus = null;
        }
      });
    },

    // Ensure the auth is ready before mounting the application
    async ensureAuthInitialized() {
      if (!this.isLoadingAuth) return;
      await this.initializeAuth();
    },

    clearSubscriptions() {
      // Logic to clear listeners if needed
    }
  }
});