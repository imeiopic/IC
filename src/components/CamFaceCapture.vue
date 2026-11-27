<template>
  <BioFaceCapture
    :user-name="props.userName"
    :is-uploading="props.isUploading"
    :upload-message="props.uploadMessage"
    @image-captured="handleImageCaptured"
    @biometric-hash="handleBiometricHash"
    @raw-face-image="handleRawFaceImage"
    @upload-request="handleUploadRequest"
    @error="handleError"
  />
</template>

<script setup lang="ts">
import BioFaceCapture from './BioFaceCapture.vue';

const props = defineProps<{
  userName?: string;
  isUploading?: boolean;
  uploadMessage?: string | null;
}>();

const emit = defineEmits<{
  (e: 'image-captured', biometricHash: string, livenessAction: string | null): void;
  (e: 'biometric-hash', biometricHash: string, livenessAction: string | null): void;
  (e: 'raw-face-image', imageData: string, livenessAction: string | null): void;
  (e: 'upload-request', imageData: string, livenessAction: string | null): void;
  (e: 'error', message: string): void;
}>();

const handleImageCaptured = (biometricHash: string, livenessAction: string | null) => {
  emit('image-captured', biometricHash, livenessAction);
};

const handleBiometricHash = (biometricHash: string, livenessAction: string | null) => {
  emit('biometric-hash', biometricHash, livenessAction);
};

const handleRawFaceImage = (imageData: string, livenessAction: string | null) => {
  emit('raw-face-image', imageData, livenessAction);
};

const handleUploadRequest = (imageData: string, livenessAction: string | null) => {
  emit('upload-request', imageData, livenessAction);
};

const handleError = (message: string) => {
  emit('error', message);
};
</script>
