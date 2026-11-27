<template>
  <div class="signup-container">
    <h2>Sign Up</h2>
    <form @submit.prevent="signup">
      <label for="fullName">Full Name</label>
      <div class="field">
        <input id="fullName" type="text" v-model="fullName" autocomplete="name" required />
        <button
          v-if="voiceSupported"
          type="button"
          class="mic"
          :class="{ listening }"
          :aria-label="listening ? 'Stop voice entry' : 'Enter full name by voice'"
          @click="toggleVoice"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
      </div>
      <button type="submit" class="submit" :disabled="loading">Continue</button>
      <div class="social-auth" aria-label="Continue with a social provider">
        <button type="button" class="social-btn google" @click="continueWithProvider('google')" :disabled="loading">
          Continue with Google
        </button>
        <button type="button" class="social-btn apple" @click="continueWithProvider('apple')" :disabled="loading">
          Continue with Apple
        </button>
      </div>
      <PendingBiometric ref="biometric" />
      <div v-if="error" class="error">{{ error }}</div>
      <div v-if="success" class="success">{{ success }}</div>
      <div v-if="loading" class="loading">Creating your account...</div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { GoogleAuthProvider, OAuthProvider, getAuth, signInWithCustomToken, signInWithPopup } from 'firebase/auth'
import { app, auth } from '../firebase'
import PendingBiometric from './PendingBiometric.vue'
import { getProviderLabel, storePendingProviderAuth } from '@/utils/providerPendingAuth'

const router = useRouter()
const biometric = ref<InstanceType<typeof PendingBiometric> | null>(null)

const enrollPendingBiometric = async () => (await biometric.value?.enroll()) || ''

const returnToOnboarding = () => {
  if (router.currentRoute.value.query.redirect === '/onboarding') {
    void router.replace('/onboarding')
  }
}

const continueWithProvider = async (providerType: 'google' | 'apple') => {
  error.value = ''
  success.value = ''
  loading.value = true

  const authInstance = getAuth(app)
  const provider = providerType === 'google' ? new GoogleAuthProvider() : new OAuthProvider('apple.com')

  try {
    provider.setCustomParameters?.({
      prompt: providerType === 'google' ? 'select_account' : 'consent',
    })

    const result = await signInWithPopup(authInstance, provider)
    storePendingProviderAuth(providerType, result.user)
    success.value = `${getProviderLabel(providerType)} sign-up started. Biometric verification remains pending until your face hash is confirmed.`

    const redirectPath = typeof router.currentRoute.value.query.redirect === 'string'
      ? router.currentRoute.value.query.redirect
      : '/onboarding'

    await router.push({
      path: redirectPath,
      query: { biometric: 'pending' },
    })
  } catch (e: any) {
    error.value = e?.message || `Unable to continue with ${getProviderLabel(providerType)}.`
  } finally {
    loading.value = false
  }
}

import { createInstance } from '../createInstance'
import { toMember } from '../memberModel';

const fullName = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)

const SpeechRecognitionCtor =
  typeof window !== 'undefined'
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : undefined
const voiceSupported = !!SpeechRecognitionCtor
const listening = ref(false)
let recognition: any = null

const toggleVoice = () => {
  if (listening.value) {
    recognition?.stop()
    return
  }
  recognition = new SpeechRecognitionCtor()
  recognition.lang = navigator.language || 'en-US'
  recognition.interimResults = false
  recognition.maxAlternatives = 1
  recognition.onresult = (event: any) => {
    fullName.value = String(event.results[0][0].transcript).trim()
  }
  recognition.onerror = (event: any) => {
    error.value = `Voice entry failed: ${event.error}`
  }
  recognition.onend = () => {
    listening.value = false
  }
  error.value = ''
  listening.value = true
  recognition.start()
}

// Helper: Register member via biometric hash identity
async function registerViaFirebase() {
  const customToken = await biometric.value!.register(fullName.value.trim())
  return await signInWithCustomToken(auth, customToken)
}

// Onboarding logic: Initiate member genesis
async function initiateMemberGenesis(lat: number, lon: number) {
  // 1. Authenticate (The Internet I)
  const memberCredential = await registerViaFirebase()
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

</script>

<style scoped>
.signup-container {
  max-width: 360px;
  margin: 4rem auto;
  padding: 2.5rem 2rem;
  background: #05080a;
  color: #d8e6ea;
  border: 1px solid rgba(0, 229, 255, 0.25);
  border-radius: 2px;
  font-family: 'SF Mono', 'Fira Code', ui-monospace, monospace;
}

h2 {
  margin: 0 0 2rem;
  font-size: 0.85rem;
  font-weight: 400;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #00e5ff;
}

label {
  display: block;
  font-size: 0.65rem;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: #6b8790;
}

.field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-bottom: 1px solid rgba(0, 229, 255, 0.35);
  transition: border-color 0.2s;
}

.field:focus-within {
  border-color: #00e5ff;
}

input {
  flex: 1;
  padding: 0.75rem 0;
  background: transparent;
  border: none;
  outline: none;
  color: inherit;
  font: inherit;
}

.mic {
  display: grid;
  place-items: center;
  padding: 0.25rem;
  background: none;
  border: none;
  color: #6b8790;
  cursor: pointer;
  transition: color 0.2s;
}

.mic:hover,
.mic.listening {
  color: #00e5ff;
}

.mic.listening {
  animation: pulse 1.2s ease-in-out infinite;
}

.submit {
  width: 100%;
  margin-top: 2rem;
  padding: 0.75rem;
  background: transparent;
  border: 1px solid #00e5ff;
  border-radius: 2px;
  color: #00e5ff;
  font: inherit;
  font-size: 0.75rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.submit:hover:not(:disabled) {
  background: #00e5ff;
  color: #05080a;
}

.social-auth {
  display: grid;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.social-btn {
  width: 100%;
  padding: 0.75rem;
  border-radius: 2px;
  border: 1px solid rgba(0, 229, 255, 0.35);
  background: transparent;
  color: #d8e6ea;
  font: inherit;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.social-btn:hover:not(:disabled) {
  border-color: #00e5ff;
  background: rgba(0, 229, 255, 0.08);
}

.social-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

.social-btn.google {
  background: rgba(66, 133, 244, 0.12);
}

.social-btn.apple {
  background: rgba(17, 24, 39, 0.8);
}

.submit:disabled {
  opacity: 0.4;
  cursor: default;
}

.error,
.success,
.loading {
  margin-top: 1.25rem;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
}

.error {
  color: #ff5d73;
}

.success {
  color: #4dffb0;
}

.loading {
  color: #6b8790;
}

@keyframes pulse {
  50% {
    opacity: 0.35;
  }
}
</style>
