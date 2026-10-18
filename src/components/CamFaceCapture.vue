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
      :disabled="!cameraActive || props.isUploading"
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

// Define props
const props = defineProps<{
  userName?: string; // Optional user name for display
  isUploading?: boolean; // Controlled by parent to disable upload button
  uploadMessage?: string | null; // Message from parent about upload status
}>();

// Define emitted events, updated to include livenessAction
const emit = defineEmits<{
  (e: 'image-captured', imageData: string, livenessAction: string | null): void;
  (e: 'upload-request', imageData: string, livenessAction: string | null): void;
  (e: 'error', message: string): void;
}>();
// Template refs
const videoElement = ref<HTMLVideoElement | null>(null);
const canvasElement = ref<HTMLCanvasElement | null>(null);

const cameraActive = ref(false);
const errorMessage = ref('');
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
      console.log('CamFaceCapture: Camera started successfully.');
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
  console.log('CamFaceCapture: Camera stopped.');
}

async function captureFace() {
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
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(imageData)) {
    emit('error', 'Captured image is invalid. Please try again.');
    return;
  }

  emit('image-captured', imageData, null);
  emit('upload-request', imageData, null);
  console.log('CamFaceCapture: Image captured.');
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
  width: 100%;
  margin: 0 auto;
}

.capture-button {
  width: 100%;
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
  width: 100%;
  border-radius: 1rem;
  background: #000;
}

.video-container video {
  width: 100%;
  height: auto;
  display: block;
}

.face-guide {
  position: absolute;
  inset: 6% 14% 8%;
  border: 2px solid rgba(255, 255, 255, 0.95);
  border-radius: 50% 50% 42% 42%;
  box-shadow: inset 0 0 0 9999px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

</style>
