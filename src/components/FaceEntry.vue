<template>
  <div class="face-entry-container">
    <h2 class="text-info font-black italic mb-4 tracking-widest">FACE_ENTRY_VERIFICATION</h2>

    <div v-if="!isVerified" class="biometric-flow">
      <CamFaceCapture
        :user-name="user?.displayName || user?.email || 'User'"
        :is-uploading="isUploading"
        :upload-message="uploadMessage"
        @image-captured="handleImageCaptured"
        @raw-face-image="handleRawFaceImage"
        @upload-request="handleUploadRequest"
        @error="handleCamCaptureError"
      />

      <p v-if="globalError" class="text-danger tiny mt-3">{{ globalError }}</p>
    </div>

    <div v-else class="login-success text-center mt-5">
      <h3 class="text-success font-black italic">FACE_BIOMETRIC_READY</h3>
      <p class="text-white-50">Welcome back, {{ user?.displayName || user?.email }}!</p>
      <CButton color="info" @click="emit('login-success')">CONTINUE_TO_OS</CButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CButton } from '@coreui/vue';
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { signInWithCustomToken } from 'firebase/auth';
import { useAuth } from '../useAuth';
import CamFaceCapture from './CamFaceCapture.vue';
import { auth, biometricLookupCallable } from '@/firebase';

const emit = defineEmits(['login-success', 'login-failure']);
const router = useRouter();

const PENDING_FACE_ENTRY_BIOMETRIC_KEY = 'pending-face-entry-biometric';

const { user } = useAuth();

const isVerified = ref(false);
const globalError = ref('');
const isUploading = ref(false);
const uploadMessage = ref<string | null>(null);
const pendingImageData = ref<string | null>(null);
const pendingBiometricHash = ref<string | null>(null);
const pendingLivenessAction = ref<string | null>(null);
const lastProcessedRequest = ref<string | null>(null);

const persistPendingBiometric = (imageData: string, livenessAction: string | null) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.setItem(
    PENDING_FACE_ENTRY_BIOMETRIC_KEY,
    JSON.stringify({
      imageData,
      livenessAction,
      capturedAt: Date.now(),
    })
  );
};

const clearPendingBiometric = () => {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.removeItem(PENDING_FACE_ENTRY_BIOMETRIC_KEY);
};

const handleImageCaptured = (biometricHash: string, livenessAction: string | null) => {
  pendingBiometricHash.value = biometricHash;
  pendingLivenessAction.value = livenessAction;
  console.log('FaceEntry: Biometric hash captured and ready for verification.');
};

const handleRawFaceImage = (imageData: string, livenessAction: string | null) => {
  pendingImageData.value = imageData;
  pendingLivenessAction.value = livenessAction;
};

const handleUploadRequest = async (imageData: string, livenessAction: string | null) => {
  const resolvedImageData = imageData || pendingImageData.value;
  const resolvedLivenessAction = livenessAction ?? pendingLivenessAction.value;

  if (!resolvedImageData) {
    globalError.value = 'No face biometric image captured yet.';
    return;
  }

  const requestKey = `${resolvedImageData}|${resolvedLivenessAction ?? ''}`;
  if ((isUploading.value || isVerified.value) && lastProcessedRequest.value === requestKey) {
    return;
  }

  lastProcessedRequest.value = requestKey;
  isUploading.value = true;
  uploadMessage.value = 'Gathering face biometric...';
  globalError.value = '';

  try {
    const response = await biometricLookupCallable({
      imageData: resolvedImageData,
      livenessAction: resolvedLivenessAction,
    });
    const result = response.data as {
      success: boolean;
      message?: string;
      accountExists?: boolean;
      uid?: string;
    };

    if (result.success && result.accountExists) {
      clearPendingBiometric();
      if (result.customToken) {
        try {
          await signInWithCustomToken(auth, result.customToken);
          isVerified.value = true;
          emit('login-success');
          return;
        } catch (signInError: any) {
          console.error('FaceEntry: failed to sign in matched biometric user', signInError);
          globalError.value = signInError?.message || 'Unable to sign in matched account.';
          emit('login-failure', globalError.value);
          return;
        }
      }

      isVerified.value = true;
      emit('login-success');
      return;
    }

    globalError.value = result.message || 'No matching account found for this face biometric.';
    persistPendingBiometric(resolvedImageData, resolvedLivenessAction);
    await router.push({ path: '/signup', query: { biometric: 'pending' } });
    emit('login-failure', globalError.value);
  } catch (error: any) {
    const message = error?.message || 'Network Error';
    globalError.value = `Face biometric verification failed: ${message}`;
    console.error('FaceEntry: biometric verification request failed', error);
    emit('login-failure', globalError.value);
  } finally {
    isUploading.value = false;
    uploadMessage.value = null;
  }
};

const handleCamCaptureError = (message: string) => {
  globalError.value = `Camera Error: ${message}`;
  emit('login-failure', globalError.value);
};

watch(
  () => user.value,
  (newUser) => {
    if (!newUser) {
      isVerified.value = false;
      globalError.value = '';
      isUploading.value = false;
      uploadMessage.value = null;
      pendingImageData.value = null;
      pendingBiometricHash.value = null;
      pendingLivenessAction.value = null;
      lastProcessedRequest.value = null;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.face-entry-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 20px;
  border: 1px solid #333;
  border-radius: 12px;
  max-width: 600px;
  margin: 20px auto;
  background-color: #0a0a0a;
  color: #eee;
  position: relative;
}

.biometric-flow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
}

.login-success {
  width: 100%;
}
</style>
