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
        <div style="margin-bottom: 0.5rem; font-weight: 500;">Log in with Google</div>
        <button type="button" class="google-btn" @click="googleSignup" style="margin-bottom: 1rem;display:flex;align-items:center;justify-content:center;gap:0.5rem;">
          <img src="../assets/images/google.png" alt="Google" style="width:20px;height:20px;vertical-align:middle;" />
          Log in with Google
        </button>
        <div style="margin-bottom: 0.5rem; font-weight: 500;">Sign up with Google</div>
        <button type="button" class="google-btn" @click="googleSignup" style="display:flex;align-items:center;justify-content:center;gap:0.5rem;">
          <img src="../assets/images/google.png" alt="Google" style="width:20px;height:20px;vertical-align:middle;" />
          Sign up with Google
        </button>
      </div>
  </div>
</template>

<script setup lang="ts">
/// <reference path="../firebase.js.d.ts" />
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { app } from '../firebase'
import { useAuth } from '@/composables/useAuth'
import { grantMyWorldAccess } from '@/utils/myWorldSession'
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

const googleSignup = async () => {
  error.value = ''
  try {
    const auth = getAuth(app)
    const provider = new GoogleAuthProvider()
    await signInWithPopup(auth, provider)
    router.push({ path: postLoginPath() })
  } catch (e: any) {
    error.value = e.message
  }
}
const email = ref(isImeRoute.value ? 'imeiopic@gmail.com' : '')
const password = ref(isImeRoute.value ? 'ime-dashboard-2026' : '')
const error = ref('')
const faceLoginMessage = ref('')
const faceLoginMessageType = ref('info')

const handleFaceLoginSuccess = () => {
  faceLoginMessage.value = 'Face login successful. Opening the mesh.'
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
