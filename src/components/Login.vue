<template>
  <div class="login-container">
    <img src="../assets/images/iologo.png" alt="IOPIC Logo" style="display:block;margin:0 auto 1.5rem auto;width:90px;" />
    <h2>{{ isImeRoute ? 'IME Login' : 'Login' }}</h2>
    <form @submit.prevent="login">
      <div>
        <label for="email">Email:</label>
        <input type="email" v-model="email" required />
      </div>
      <div>
        <label for="password">Password:</label>
        <input type="password" v-model="password" required />
      </div>
      <button type="submit">Login</button>
      <div v-if="error" class="error">{{ error }}</div>
    </form>

    <div class="face-login-panel">
      <FaceEntry @login-success="handleFaceLoginSuccess" @login-failure="handleFaceLoginFailure" />
      <p v-if="faceLoginMessage" class="face-login-message" :class="faceLoginMessageType">{{ faceLoginMessage }}</p>
    </div>
    
    <div class="google-container" style="margin-top: 2rem; text-align: center;">
      <div style="margin-bottom: 0.5rem; font-weight: 500;">Continue with a provider</div>
      <button type="button" class="google-btn" @click="continueWithProvider('google')" style="margin-bottom: 1rem;display:flex;align-items:center;justify-content:center;gap:0.5rem;">
          <img src="../assets/images/google.png" alt="Google" style="width:20px;height:20px;vertical-align:middle;" />
        Continue with Google
        </button>
      <button type="button" class="google-btn apple-btn" @click="continueWithProvider('apple')" style="display:flex;align-items:center;justify-content:center;gap:0.5rem;">
        <span aria-hidden="true" style="font-size: 1.25rem; line-height: 1;"></span>
        Continue with Apple
        </button>
      </div>
  </div>
</template>

<script setup lang="ts">
/// <reference path="../firebase.js.d.ts" />
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, signInWithEmailAndPassword, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInWithRedirect } from 'firebase/auth'
import { app } from '../firebase'
import { useAuth } from '@/composables/useAuth'
import { grantMyWorldAccess } from '@/utils/myWorldSession'
import { getImeAuthEmail, IME_AUTH_PASSWORD } from '@/utils/imeAuth'
import { getProviderLabel, storePendingProviderAuth } from '@/utils/providerPendingAuth'
import FaceEntry from './FaceEntry.vue'
const router = useRouter()
const isImeRoute = computed(() => router.currentRoute.value.path.startsWith('/ime'))
const { currentDeviceAccess } = useAuth()
const postLoginPath = () => {
  if (router.currentRoute.value.query.redirect === '/onboarding') {
    return '/onboarding'
  }

  if (isImeRoute.value) {
    return '/ime'
  }

  if (currentDeviceAccess.value?.status === 'trusted') {
    grantMyWorldAccess()
    return '/myworld'
  }

  return '/'
}

const continueWithProvider = async (providerType: 'google' | 'apple') => {
  error.value = ''
  const auth = getAuth(app)
  const provider = providerType === 'google' ? new GoogleAuthProvider() : new OAuthProvider('apple.com')

  try {
    provider.setCustomParameters({
      prompt: providerType === 'google' ? 'select_account' : 'consent',
    })

    const result = await signInWithPopup(auth, provider)
    storePendingProviderAuth(providerType, result.user)

    const label = getProviderLabel(providerType)
    faceLoginMessage.value = `${label} sign-in is active, but biometric verification remains pending until your face hash is confirmed.`
    faceLoginMessageType.value = 'info'

    router.push({ path: postLoginPath() })
  } catch (e: any) {
    const isPopupBlocked = e?.code === 'auth/popup-blocked' || e?.code === 'auth/cancelled-popup-request';

    if (isPopupBlocked && providerType === 'google') {
      try {
        await signInWithRedirect(auth, provider)
        return
      } catch (redirectError: any) {
        error.value = redirectError?.message || 'Google sign-in was blocked by the browser and redirect sign-in also failed.'
        return
      }
    }

    error.value = e?.message || `${getProviderLabel(providerType)} sign-in failed.`
  }
}

const googleSignup = async () => continueWithProvider('google')
const email = ref(isImeRoute.value ? getImeAuthEmail() : '')
const password = ref(isImeRoute.value ? IME_AUTH_PASSWORD : '')
const error = ref('')
const faceLoginMessage = ref('')
const faceLoginMessageType = ref('info')

const handleFaceLoginSuccess = () => {
  faceLoginMessage.value = 'Face login successful. Opening the VRE.'
  faceLoginMessageType.value = 'success'
  router.push({ path: postLoginPath() })
}

const handleFaceLoginFailure = (message: string) => {
  faceLoginMessage.value = message || 'Face login failed. Please try again.'
  faceLoginMessageType.value = 'error'
}

const login = async () => {
  error.value = ''
  try {
    const auth = getAuth(app)
    await signInWithEmailAndPassword(auth, email.value, password.value)
    router.push({ path: postLoginPath() })
  } catch (e: any) {
    error.value = e.message
  }
}
</script>

<style scoped>
.login-background {
  background-image: url();
  background-size: cover;
  background-position: center;
  min-height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-container {
  max-width: 400px;
  margin: 2rem auto;
  padding: 2rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  background: #fff;
}
label {
  display: block;
  margin-bottom: 0.5rem;
}
input {
  width: 100%;
  padding: 0.5rem;
  margin-bottom: 1rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}
button {
  width: 100%;
  padding: 0.75rem;
  background: #42b983;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
}
.error {
  color: red;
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
.apple-btn {
  background: #111827;
}
.face-login-panel {
  margin-top: 1.5rem;
  padding: 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
}
.face-login-message {
  margin-top: 0.75rem;
  font-size: 0.9rem;
}
.face-login-message.success { color: #16a34a; }
.face-login-message.error { color: #dc2626; }
.face-login-message.info { color: #2563eb; }

</style>
