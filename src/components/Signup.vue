<template>
  <div class="signup-container">
    <img src="../assets/images/iologo.png" alt="IOPIC Logo"
      style="display:block;margin:0 auto 1.5rem auto;width:90px;" />
    <h2>Sign Up</h2>
    <form @submit.prevent="signup">
      <div>
        <label for="email">Email:</label>
        <input type="email" v-model="email" required />
      </div>
      <div>
        <label for="password">Password:</label>
        <input type="password" v-model="password" required />
      </div>
      <button type="submit" :disabled="loading">Sign Up</button>
      <button type="button" class="google-btn" @click="googleSignup">Sign up with Google</button>
      <div v-if="pendingBiometricMessage" class="info">{{ pendingBiometricMessage }}</div>
      <div v-if="error" class="error">{{ error }}</div>
      <div v-if="success" class="success">{{ success }}</div>
      <div v-if="loading" class="loading">Creating your account...</div>
    </form>
    <img :src="enter" alt="Enter the World" style="margin-top:2rem; width:100%; border-radius:8px;" />
  </div>
</template>

<script setup lang="ts">
// @ts-ignore
import enter from '../assets/images/entertheworld.png'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { biometricEnrollCallable } from '../firebase'

type PendingBiometric = {
  imageData: string
  livenessAction: string | null
  capturedAt: number
}

const PENDING_FACE_ENTRY_BIOMETRIC_KEY = 'pending-face-entry-biometric'
const router = useRouter()

const returnToOnboarding = () => {
  if (router.currentRoute.value.query.redirect === '/onboarding') {
    void router.replace('/onboarding')
  }
}

const googleSignup = async () => {
  error.value = ''
  try {
    const auth = getAuth(app)
    const provider = new GoogleAuthProvider()
    await signInWithPopup(auth, provider)
    const biometricEnrollmentMessage = await enrollPendingBiometric()
    success.value = biometricEnrollmentMessage || 'Google signup successful! Face biometric ready.'
    returnToOnboarding()
  } catch (e: any) {
    error.value = e.message
  }
}
import { createInstance } from '../createInstance'
import { toMember } from '../memberModel';
import { app } from '../firebase-config';

const email = ref('')
const password = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)
const pendingBiometric = ref<PendingBiometric | null>(null)
const pendingBiometricMessage = ref('')

const loadPendingBiometric = () => {
  if (typeof window === 'undefined') {
    return null
  }

  const rawValue = window.sessionStorage.getItem(PENDING_FACE_ENTRY_BIOMETRIC_KEY)
  if (!rawValue) {
    return null
  }

  try {
    const parsed = JSON.parse(rawValue) as PendingBiometric
    if (!parsed?.imageData) {
      window.sessionStorage.removeItem(PENDING_FACE_ENTRY_BIOMETRIC_KEY)
      return null
    }
    return parsed
  } catch {
    window.sessionStorage.removeItem(PENDING_FACE_ENTRY_BIOMETRIC_KEY)
    return null
  }
}

const clearPendingBiometric = () => {
  pendingBiometric.value = null
  pendingBiometricMessage.value = ''

  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem(PENDING_FACE_ENTRY_BIOMETRIC_KEY)
  }
}

const enrollPendingBiometric = async () => {
  if (!pendingBiometric.value) {
    return ''
  }

  try {
    const response = await biometricEnrollCallable({
      imageData: pendingBiometric.value.imageData,
      livenessAction: pendingBiometric.value.livenessAction || 'FACE_BIOMETRIC_ENROLLMENT',
    })
    const result = response.data as { success?: boolean; message?: string }

    if (result.success) {
      clearPendingBiometric()
      return 'Sign up successful and face biometric enrolled.'
    }

    return result.message || 'Sign up successful, but face biometric enrollment needs another try.'
  } catch (e: any) {
    return e?.message || 'Sign up successful, but face biometric enrollment needs another try.'
  }
}

// Helper: Register member via Firebase
async function registerViaFirebase(email: string, password: string) {
  const auth = getAuth(app)
  return await createUserWithEmailAndPassword(auth, email, password)
}

// Onboarding logic: Initiate member genesis
async function initiateMemberGenesis(email: string, password: string, lat: number, lon: number) {
  // 1. Authenticate (The Internet I)
  const memberCredential = await registerViaFirebase(email, password)
  const member = toMember(memberCredential.user)
  // 2. Define the Instance (The People P)
  await createInstance(
    member.id,
    {
      x: lat,
      y: lon,
      z: 0 // Surface of Earth
    }
  )
  console.log("iiii = ! : The Member has entered the Fabric.")
  return memberCredential
}

const signup = async () => {
  error.value = ''
  success.value = ''
  loading.value = true
  // Get geolocation
  if (!navigator.geolocation) {
    error.value = 'Geolocation is not supported by your browser.'
    loading.value = false
    return
  }
  navigator.geolocation.getCurrentPosition(async (position) => {
    try {
      await initiateMemberGenesis(
        email.value,
        password.value,
        position.coords.latitude,
        position.coords.longitude
      )
      const biometricEnrollmentMessage = await enrollPendingBiometric()
      success.value = biometricEnrollmentMessage || 'Sign up successful! Face biometric ready.'
      returnToOnboarding()
    } catch (e: any) {
      error.value = e.message || 'Signup failed.'
    } finally {
      loading.value = false
    }
  }, (geoErr) => {
    error.value = 'Failed to get location: ' + geoErr.message
    loading.value = false
  })
}

onMounted(() => {
  pendingBiometric.value = loadPendingBiometric()
  if (pendingBiometric.value) {
    pendingBiometricMessage.value = 'Face biometric captured. Finish signup to enroll it automatically.'
  }
})
</script>

<style scoped>
.signup-container {
  max-width: 400px;
  margin: 2rem auto;
  padding: 2rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  background: #fff url('../assets/images/entertheworld.png') no-repeat center center;
  background-size: cover;
}

.error {
  color: red;
  margin-top: 1rem;
}

.success {
  color: green;
  margin-top: 1rem;
}

.info {
  color: #1d4ed8;
  margin-top: 1rem;
}

.loading {
  color: #007bff;
  margin-top: 1rem;
}

.google-btn {
  width: 100%;
  padding: 0.75rem;
  background: #4285f4;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
}
</style>
