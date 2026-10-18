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
  profilePictureUrl: string | null;
  anchorTier: string | null;
  nodeMultiplier: number;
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
    profilePictureUrl: null,
    anchorTier: null,
    nodeMultiplier: 1,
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
            this.profilePictureUrl = null;
            this.anchorTier = null;
            this.nodeMultiplier = 1;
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
          this.anchorTier = data.anchorTier ?? data.stripe?.product?.tier ?? null;
          this.nodeMultiplier = data.nodeMultiplier ?? data.iowb?.multiplier ?? 1;
          this.profilePictureUrl = data.profilePictureUrl ?? null;
        }
      });
    },

    applyEntityProfileSnapshot(data: Record<string, any> | null, fallbackName?: string | null) {
      if (!data) {
        this.userDisplayName = fallbackName ?? this.currentUser?.displayName ?? null;
        this.isGrounded = false;
        this.entityProfileLocation = null;
        this.entityProfileImagePath = null;
        this.entityProfileStatus = null;
        return;
      }

      this.userDisplayName = data.fullName || fallbackName || this.currentUser?.displayName || null;
      this.isGrounded = data.biometricVerified === true || data.status === 'Grounded_Node';
      this.entityProfileLocation = data.location ?? null;
      this.entityProfileImagePath = data.biometricImagePath ?? null;
      this.entityProfileStatus = data.status ?? null;
      this.profilePictureUrl = data.profilePictureUrl ?? data.photoURL ?? this.profilePictureUrl ?? null;
      this.anchorTier = data.anchorTier ?? this.anchorTier;
      this.nodeMultiplier = typeof data.nodeMultiplier === 'number' ? data.nodeMultiplier : this.nodeMultiplier;
    },

    subscribeToEntityProfile(uid: string) {
      const profileRef = doc(db, 'entities', uid, 'profile', 'main');
      return onSnapshot(profileRef, (snapshot) => {
        if (snapshot.exists()) {
          this.applyEntityProfileSnapshot(snapshot.data(), this.currentUser?.displayName ?? null);
        } else {
          this.applyEntityProfileSnapshot(null, this.currentUser?.displayName ?? null);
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