<template>
  <div class="cam-face-capture">
    <h2>Face Capture for {{ props.userName || 'User' }}</h2>
    <p class="helper-text">Center your face in the frame, then capture it to continue.</p>
    <div class="video-container">
      <video ref="videoElement" autoplay playsinline muted></video>
      <div class="face-guide" aria-hidden="true"></div>
      <canvas ref="canvasElement" style="display: none"></canvas>
    </div>
    <button
      class="capture-button"
      :disabled="!cameraActive || props.isUploading || captureInFlight"
      @click="captureFace"
    >
      {{ props.isUploading ? props.uploadMessage || 'Processing...' : 'Capture Face' }}
    </button>
    <div v-if="!cameraActive && !errorMessage" class="state-pill">Starting camera...</div>
    <div v-if="errorMessage" class="error-pill">{{ errorMessage }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { buildFaceCropRect } from '../utils/faceCrop';
import { hashFaceImage } from '../utils/biometricCapture';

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

const videoElement = ref<HTMLVideoElement | null>(null);
const canvasElement = ref<HTMLCanvasElement | null>(null);

const cameraActive = ref(false);
const errorMessage = ref('');
const captureInFlight = ref(false);
let mediaStream: MediaStream | null = null;
let cameraStartPromise: Promise<void> | null = null;

async function startCamera() {
  if (cameraActive.value && mediaStream) {
    return;
  }

  if (cameraStartPromise) {
    await cameraStartPromise;
    return;
  }

  errorMessage.value = '';

  cameraStartPromise = (async () => {
    if (!videoElement.value) {
      errorMessage.value = 'Video element not found.';
      emit('error', errorMessage.value);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      errorMessage.value = 'Camera API is unavailable in this browser.';
      emit('error', errorMessage.value);
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });

      if (!videoElement.value) {
        mediaStream.getTracks().forEach((track) => track.stop());
        return;
      }

      videoElement.value.srcObject = mediaStream;
      await videoElement.value.play().catch(() => undefined);
      videoElement.value.style.transform = 'scaleX(-1)';
      cameraActive.value = true;
      console.log('FaceCaptureModal: Camera started successfully.');
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      errorMessage.value = `Failed to access camera: ${err.message || err}`;
      emit('error', errorMessage.value);
      cameraActive.value = false;
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        mediaStream = null;
      }
    }
  })();

  try {
    await cameraStartPromise;
  } finally {
    cameraStartPromise = null;
  }
}

function stopCamera() {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
  if (videoElement.value) {
    videoElement.value.srcObject = null;
    videoElement.value.style.transform = '';
  }
  cameraActive.value = false;
  errorMessage.value = '';
  console.log('FaceCaptureModal: Camera stopped.');
}

async function captureFace() {
  if (props.isUploading || captureInFlight.value) {
    return;
  }

  captureInFlight.value = true;

  try {
    if (!cameraActive.value) {
      await startCamera();
    }

    if (!cameraActive.value) {
      emit('error', 'Camera not active.');
      return;
    }

    if (!videoElement.value || !canvasElement.value || !cameraActive.value) {
      emit('error', 'Camera not active or elements not ready.');
      return;
    }

    const video = videoElement.value;
    const canvas = canvasElement.value;
    if (!video.videoWidth || !video.videoHeight) {
      emit('error', 'Camera image is not ready. Please try again.');
      return;
    }

    const context = canvas.getContext('2d');

    if (!context) {
      emit('error', 'Could not get 2D context from canvas.');
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const cropRect = buildFaceCropRect(canvas.width, canvas.height);
    const croppedCanvas = document.createElement('canvas');
    croppedCanvas.width = cropRect.width;
    croppedCanvas.height = cropRect.height;
    const croppedContext = croppedCanvas.getContext('2d');

    if (!croppedContext) {
      emit('error', 'Could not crop captured image.');
      return;
    }

    croppedContext.drawImage(
      canvas,
      cropRect.x,
      cropRect.y,
      cropRect.width,
      cropRect.height,
      0,
      0,
      cropRect.width,
      cropRect.height,
    );

    const imageData = croppedCanvas.toDataURL('image/jpeg');
    if (!imageData.startsWith('data:image/jpeg;base64,')) {
      emit('error', 'Captured image is invalid. Please try again.');
      return;
    }

    const biometricHash = await hashFaceImage(imageData);
    const livenessAction = 'FACE_BIOMETRIC_ENROLLMENT';
    emit('image-captured', biometricHash, livenessAction);
    emit('biometric-hash', biometricHash, livenessAction);
    emit('raw-face-image', imageData, livenessAction);
    emit('upload-request', imageData, livenessAction);
    console.log('FaceCaptureModal: Biometric hash captured.', biometricHash);
  } finally {
    captureInFlight.value = false;
  }
}

watch(
  () => props.isUploading,
  (isUploading) => {
    if (!isUploading && !cameraActive.value && videoElement.value) {
      void startCamera();
    }
  }
);

onMounted(() => {
  void startCamera();
});

onUnmounted(() => {
  stopCamera();
});
</script>

<style scoped>
.cam-face-capture {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: min(100%, 520px);
  max-width: 100%;
  margin: 0 auto;
}

.capture-button {
  width: min(100%, 420px);
  padding: 12px 16px;
  border: 0;
  border-radius: 8px;
  background: #0dcaf0;
  color: #000;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 800;
}

.capture-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.helper-text {
  color: #9ca3af;
  font-size: 0.95rem;
  text-align: center;
  margin: 0;
}

.state-pill {
  color: #0f766e;
  font-weight: 600;
}

.error-pill {
  color: #b91c1c;
  font-weight: 600;
}

.video-container {
  position: relative;
  overflow: hidden;
  width: min(100%, 480px);
  max-width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 1rem;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.video-container video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center;
  background: #000;
}

.face-guide {
  position: absolute;
  inset: 6% 14% 8%;
  border: 2px solid rgba(255, 255, 255, 0.95);
  border-radius: 50% 50% 42% 42%;
  box-shadow: inset 0 0 0 9999px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

@media (max-width: 480px) {
  .cam-face-capture {
    width: min(100%, 360px);
    gap: 10px;
  }

  .helper-text {
    font-size: 0.84rem;
    padding: 0 0.5rem;
  }

  .video-container {
    width: min(100%, 340px);
    border-radius: 0.9rem;
  }

  .capture-button {
    font-size: 1rem;
    padding: 0.9rem 1rem;
  }
}
</style>
