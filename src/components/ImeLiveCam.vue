<template>
  <div class="ime-live-cam">
    <div class="heading">
      <p class="eyebrow">{{ label }}</p>
      <h3>{{ headline }}</h3>
    </div>

    <div class="camera-shell">
      <video
        ref="videoElement"
        autoplay
        playsinline
        muted
        :class="{ mirrored: cameraFacing === 'user' }"
      />

      <div v-if="!cameraReady" class="camera-overlay">
        <span>{{ statusText }}</span>
      </div>

      <div class="face-guide" aria-hidden="true" />
    </div>

    <div class="controls">
      <button
        class="secondary-button"
        type="button"
        :disabled="busy || disabled"
        @click="cameraReady ? stopCamera() : startCamera()"
      >
        {{ cameraReady ? 'Stop Camera' : 'Start Camera' }}
      </button>

      <button
        class="primary-button"
        type="button"
        :disabled="!cameraReady || busy || disabled || isCapturing"
        @click="captureFrame"
      >
        {{ isCapturing ? 'Capturing...' : captureButtonText }}
      </button>
    </div>

    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    label?: string;
    headline?: string;
    captureButtonText?: string;
    cameraFacing?: 'user' | 'environment';
    autoStart?: boolean;
    disabled?: boolean;
    busy?: boolean;
  }>(),
  {
    label: 'LIVE CAM',
    headline: 'Confirm your presence',
    captureButtonText: 'Capture Frame',
    cameraFacing: 'user',
    autoStart: true,
    disabled: false,
    busy: false,
  },
);

const emit = defineEmits<{
  (event: 'ready', ready: boolean): void;
  (event: 'error', message: string): void;
  (event: 'capture', imageData: string): void;
  (event: 'image-captured', imageData: string): void;
}>();

const videoElement = ref<HTMLVideoElement | null>(null);
const canvasElement = ref<HTMLCanvasElement | null>(null);
const cameraReady = ref(false);
const isCapturing = ref(false);
const errorMessage = ref('');
let mediaStream: MediaStream | null = null;
let cameraStartPromise: Promise<void> | null = null;

const statusText = computed(() => {
  if (errorMessage.value) return 'Camera unavailable';
  return cameraReady.value ? 'Camera live' : 'Starting camera...';
});

const ensureCanvas = () => {
  if (!canvasElement.value) {
    canvasElement.value = document.createElement('canvas');
  }
  return canvasElement.value;
};

async function startCamera() {
  if (cameraReady.value && mediaStream) {
    return;
  }

  if (cameraStartPromise) {
    await cameraStartPromise;
    return;
  }

  errorMessage.value = '';

  cameraStartPromise = (async () => {
    if (!videoElement.value) {
      const message = 'Video element is not ready yet.';
      errorMessage.value = message;
      emit('error', message);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      const message = 'This browser does not support camera access.';
      errorMessage.value = message;
      emit('error', message);
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: props.cameraFacing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (!videoElement.value) {
        mediaStream.getTracks().forEach((track) => track.stop());
        return;
      }

      videoElement.value.srcObject = mediaStream;
      await videoElement.value.play().catch(() => undefined);
      videoElement.value.style.transform = props.cameraFacing === 'user' ? 'scaleX(-1)' : 'none';
      cameraReady.value = true;
      emit('ready', true);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? `Failed to access camera: ${error.message}`
          : 'Failed to access camera.';
      errorMessage.value = message;
      emit('error', message);
      cameraReady.value = false;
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

  cameraReady.value = false;
  emit('ready', false);
  errorMessage.value = '';
}

async function captureFrame() {
  if (!cameraReady.value || props.busy || props.disabled || isCapturing.value) {
    return;
  }

  isCapturing.value = true;

  try {
    if (!videoElement.value) {
      throw new Error('Video element is not available.');
    }

    const canvas = ensureCanvas();
    const video = videoElement.value;

    if (!video.videoWidth || !video.videoHeight) {
      throw new Error('Camera image is not ready yet.');
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not create a canvas context.');
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    if (!imageData.startsWith('data:image/jpeg')) {
      throw new Error('Captured image is invalid.');
    }

    emit('capture', imageData);
    emit('image-captured', imageData);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Image capture failed.';
    emit('error', message);
    errorMessage.value = message;
  } finally {
    isCapturing.value = false;
  }
}

onMounted(() => {
  if (props.autoStart) {
    void startCamera();
  }
});

onUnmounted(() => {
  stopCamera();
});
</script>

<style scoped>
.ime-live-cam {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: min(100%, 560px);
  padding: 1.5rem;
  border-radius: 24px;
  border: 1px solid rgba(125, 211, 252, 0.28);
  background: rgba(8, 15, 25, 0.88);
  box-shadow: 0 18px 36px rgba(2, 6, 23, 0.35);
  color: #e2f7ff;
}

.heading {
  text-align: center;
}

.eyebrow {
  margin: 0 0 0.4rem;
  color: #67e8f9;
  letter-spacing: 0.28rem;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
}

h3 {
  margin: 0;
  font-size: clamp(1.3rem, 2vw, 2rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.camera-shell {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(15, 23, 42, 0.95);
}

video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  background: #020617;
}

video.mirrored {
  transform: scaleX(-1);
}

.camera-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(2, 6, 23, 0.42);
  color: rgba(224, 242, 254, 0.9);
  letter-spacing: 0.12em;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
}

.face-guide {
  position: absolute;
  inset: 50% auto auto 50%;
  width: 58%;
  height: 64%;
  border: 2px solid rgba(103, 232, 249, 0.9);
  border-radius: 32% 32% 38% 38%;
  transform: translate(-50%, -50%);
  box-shadow: inset 0 0 0 9999px rgba(8, 15, 25, 0.18);
  pointer-events: none;
}

.controls {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  flex-wrap: wrap;
}

button {
  border: 1px solid rgba(34, 211, 238, 0.6);
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.primary-button {
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.8), rgba(8, 47, 73, 0.9));
  color: #f0fdf4;
}

.secondary-button {
  background: rgba(15, 23, 42, 0.72);
  color: #e2f7ff;
}

button:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(34, 211, 238, 0.2);
}

.error-message {
  margin: 0;
  text-align: center;
  color: #fca5a5;
  font-size: 0.82rem;
}
</style>
