// src/composables/useProfileManagement.ts
import { ref } from 'vue';
import { auth, db } from '@/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export function useProfileManagement() {
  const profile = ref<Record<string, unknown> | null>(null);

  async function fetchProfile() {
    const user = auth.currentUser;
    if (!user) {
      profile.value = null;
      return null;
    }

    const profileRef = doc(db, 'users', user.uid, 'profile', 'main');
    const snapshot = await getDoc(profileRef);
    const nextProfile = snapshot.exists() ? snapshot.data() : null;
    profile.value = nextProfile;
    return nextProfile;
  }

  async function updateProfile(newProfile: Record<string, unknown>) {
    const user = auth.currentUser;
    if (!user) {
      return null;
    }

    const profileRef = doc(db, 'users', user.uid, 'profile', 'main');
    const payload = {
      ...newProfile,
      updatedAt: serverTimestamp(),
    };

    await setDoc(profileRef, payload, { merge: true });
    profile.value = payload;
    return payload;
  }

  return {
    profile,
    fetchProfile,
    updateProfile,
  };
}
