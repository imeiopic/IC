<template>
  <div v-if="message" class="info">{{ message }}</div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { biometricEnrollCallable, biometricRegisterCallable } from '../firebase'
import { clearPendingProviderAuth, getProviderLabel, readPendingProviderAuth } from '@/utils/providerPendingAuth'

type PendingBiometric = {
  imageData: string
  livenessAction: string | null
  capturedAt: number
}

const PENDING_FACE_ENTRY_BIOMETRIC_KEY = 'pending-face-entry-biometric'

const pendingBiometric = ref<PendingBiometric | null>(null)
const message = ref('')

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
  message.value = ''
  clearPendingProviderAuth()

  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem(PENDING_FACE_ENTRY_BIOMETRIC_KEY)
  }
}

const enroll = async () => {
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

const register = async (fullName: string) => {
  if (!pendingBiometric.value) {
    throw new Error('Capture your face biometric before signing up.')
  }

  const response = await biometricRegisterCallable({
    imageData: pendingBiometric.value.imageData,
    livenessAction: pendingBiometric.value.livenessAction || 'FACE_BIOMETRIC_ENROLLMENT',
    fullName,
  })
  const result = response.data as { customToken: string }
  clearPendingBiometric()
  return result.customToken
}

onMounted(() => {
  pendingBiometric.value = loadPendingBiometric()
  const pendingProviderAuth = readPendingProviderAuth()

  if (pendingBiometric.value) {
    message.value = 'Face biometric captured. Finish signup to enroll it automatically.'
    return
  }

  if (pendingProviderAuth) {
    message.value = `${getProviderLabel(pendingProviderAuth.provider)} sign-up is active, but biometric verification is still pending until a valid face hash is confirmed.`
  }
})

defineExpose({ enroll, register })
</script>

<style scoped>
.info {
  color: #6b8790;
  margin-top: 1.25rem;
  font-size: 0.75rem;
}
</style>
