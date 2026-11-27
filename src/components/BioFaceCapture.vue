<template>
  <div class="bio-face-capture" aria-live="polite">
    <div class="capture-header">
      <div>
        <p class="capture-kicker">Identity capture</p>
        <h3>{{ displayHeading }}</h3>
      </div>
    </div>

    <div class="video-shell">
      <video
        ref="videoElement"
        class="capture-video"
        autoplay
        playsinline
        muted
      ></video>
      <div class="face-guide" aria-hidden="true"></div>
      <canvas ref="canvasElement" class="capture-canvas" aria-hidden="true"></canvas>
    </div>

    <div v-if="statusMessage" class="status-message" :class="{ error: hasError }">
      {{ statusMessage }}
    </div>

    <div v-if="captureMetrics" class="quality-grid" aria-live="polite">
      <div class="quality-pill" :class="{ good: captureMetrics.resolutionOk, warn: !captureMetrics.resolutionOk }">
        Resolution: {{ captureMetrics.width }}x{{ captureMetrics.height }}
      </div>
      <div class="quality-pill" :class="{ good: captureMetrics.zoomOk, warn: !captureMetrics.zoomOk }">
        Zoom: {{ captureMetrics.zoomLabel }}
      </div>
      <div class="quality-pill" :class="{ good: captureMetrics.lightOk, warn: !captureMetrics.lightOk }">
        Lighting: {{ captureMetrics.lightLabel }}
      </div>
    </div>

    <button
      type="button"
      class="capture-button"
      :disabled="!cameraReady || isUploading || isCapturing"
      @click="captureFace"
    >
      {{ isUploading ? (uploadMessage || 'Processing...') : captureLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import * as faceapi from 'face-api.js';
import { buildFaceCropRect } from '@/utils/faceCrop';
import { hashFaceImage } from '@/utils/biometricCapture';
import { loadFaceLivenessModels } from '@/composables/FaceAuth';
import { evaluateFaceLiveness, type FaceLivenessStage } from '@/utils/faceLiveness';

const props = withDefaults(
  defineProps<{
    userName?: string;
    heading?: string;
    captureLabel?: string;
    isUploading?: boolean;
    uploadMessage?: string | null;
  }>(),
  {
    heading: 'Biometric face capture',
    captureLabel: 'Capture Face',
    isUploading: false,
    uploadMessage: null,
  },
);

const emit = defineEmits<{
  (e: 'image-captured', biometricHash: string, livenessAction: string | null): void;
  (e: 'biometric-hash', biometricHash: string, livenessAction: string | null): void;
  (e: 'raw-face-image', imageData: string, livenessAction: string | null): void;
  (e: 'upload-request', imageData: string, livenessAction: string | null): void;
  (e: 'error', message: string): void;
}>();

const videoElement = ref<HTMLVideoElement | null>(null);
const canvasElement = ref<HTMLCanvasElement | null>(null);
const cameraReady = ref(false);
const isCapturing = ref(false);
const statusMessage = ref('Preparing camera...');
const hasError = ref(false);
const captureMetrics = ref<{
  width: number;
  height: number;
  resolutionOk: boolean;
  zoomLabel: string;
  zoomOk: boolean;
  lightLabel: string;
  lightOk: boolean;
} | null>(null);
let mediaStream: MediaStream | null = null;
let livenessModelPromise: Promise<void> | null = null;
let cancelled = false;

const livenessInstructions: Record<FaceLivenessStage, string> = {
  'turn-left': 'Slowly turn your head left.',
  'turn-right': 'Now slowly turn your head right.',
  blink: 'Blink once and keep your face in the frame.',
  smile: 'Smile naturally and hold it.',
};

const displayHeading = computed(() =>
  props.userName ? `${props.heading} for ${props.userName}` : props.heading,
);

const getCaptureReadiness = async () => {
  const reasons: string[] = [];
  const warnings: string[] = [];
  const video = videoElement.value;
  const stream = video?.srcObject as MediaStream | null;

  if (!video || !stream) {
    return {
      ok: false,
      summary: 'Camera stream is unavailable.',
      reasons: ['Camera stream is unavailable.'],
      warnings,
      maxZoom: 1,
      brightness: 0,
    };
  }

  const videoTracks =
    typeof stream.getVideoTracks === 'function'
      ? stream.getVideoTracks()
      : typeof stream.getTracks === 'function'
        ? stream.getTracks()
        : [];
  const track = videoTracks[0];
  const settings = track?.getSettings?.() ?? {};

  if (!track && !(Number(settings.width ?? video.videoWidth ?? 0) > 0 && Number(settings.height ?? video.videoHeight ?? 0) > 0)) {
    return {
      ok: false,
      summary: 'No video track is active.',
      reasons: ['No video track is active.'],
      warnings,
      maxZoom: 1,
      brightness: 0,
    };
  }

  const capabilities = track?.getCapabilities?.() ?? {};
  const width = Number(settings.width ?? video.videoWidth ?? 0) || 0;
  const height = Number(settings.height ?? video.videoHeight ?? 0) || 0;

  const zoomCapability = (capabilities as MediaTrackCapabilities & {
    zoom?: { max?: number };
  }).zoom;
  const maxZoomCapability =
    typeof zoomCapability === 'object' && 'max' in zoomCapability
      ? Number(zoomCapability.max ?? 1)
      : 1;

  let brightness = 0.5;
  try {
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = Math.min(Math.max(width || 640, 160), 640);
    sampleCanvas.height = Math.min(Math.max(height || 480, 120), 480);
    const sampleContext = sampleCanvas.getContext('2d');

    if (sampleContext && typeof sampleContext.getImageData === 'function') {
      sampleContext.drawImage(video, 0, 0, sampleCanvas.width, sampleCanvas.height);
      const { data } = sampleContext.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height);
      let totalLuminance = 0;
      for (let index = 0; index < data.length; index += 4) {
        const red = data[index];
        const green = data[index + 1];
        const blue = data[index + 2];
        totalLuminance += 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      }

      brightness = totalLuminance / (data.length / 4) / 255;
    } else {
      warnings.push('Lighting could not be validated from the current camera frame.');
    }
  } catch {
    warnings.push('Lighting could not be validated from the current camera frame.');
  }

  const resolutionOk = width >= 640 && height >= 480;
  const zoomOk = maxZoomCapability >= 1.2 || maxZoomCapability <= 1;
  const lightOk = brightness >= 0.2 && brightness <= 0.9;

  if (brightness < 0.2 || brightness > 0.9) {
    reasons.push('Lighting is outside the recommended range for a stable biometric hash.');
  }

  if (width < 640 || height < 480) {
    reasons.push('Camera resolution is below 640x480, which is too low for a reliable biometric hash.');
  }

  if (maxZoomCapability > 0 && maxZoomCapability < 1.2) {
    warnings.push('Camera zoom is limited; the face may not be isolated enough for a stable biometric hash.');
  }

  if (brightness < 0.2 || brightness > 0.9) {
    reasons.push('Lighting is outside the recommended range for a stable biometric hash.');
  }

  const metrics = {
    width,
    height,
    resolutionOk,
    zoomLabel: maxZoomCapability > 1 ? `${maxZoomCapability.toFixed(1)}x` : 'Standard',
    zoomOk,
    lightLabel: brightness < 0.2 ? 'Low' : brightness > 0.9 ? 'High' : 'Balanced',
    lightOk,
  };

  captureMetrics.value = metrics;

  return {
    ok: reasons.length === 0,
    summary: `Resolution ${width}x${height}, zoom ${maxZoomCapability.toFixed(1)}x, lighting ${brightness.toFixed(2)}. ${warnings.join(' ')}`.trim(),
    reasons,
    warnings,
    maxZoom: maxZoomCapability,
    brightness,
    metrics,
  };
};

const stopCamera = () => {
  cancelled = true;
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }

  if (videoElement.value) {
    videoElement.value.srcObject = null;
  }

  captureMetrics.value = null;
  cameraReady.value = false;
};

const startCamera = async () => {
  cancelled = false;
  livenessModelPromise = loadFaceLivenessModels();
  if (!navigator.mediaDevices?.getUserMedia) {
    const message = 'Camera access is unavailable in this browser.';
    statusMessage.value = message;
    hasError.value = true;
    emit('error', message);
    return;
  }

  try {
    statusMessage.value = 'Starting camera...';
    hasError.value = false;

    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    });

    if (!videoElement.value) {
      throw new Error('Video element is not available.');
    }

    videoElement.value.srcObject = mediaStream;
    await videoElement.value.play().catch(() => undefined);
    videoElement.value.style.transform = 'scaleX(-1)';
    await livenessModelPromise;
    const readiness = await getCaptureReadiness();
    captureMetrics.value = readiness.metrics ?? null;
    cameraReady.value = true;
    statusMessage.value = readiness.ok ? 'Center your face in the frame.' : `Capture quality needs attention: ${readiness.reasons.join(' ')}`;
    hasError.value = !readiness.ok;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to access the camera.';
    statusMessage.value = `Camera error: ${message}`;
    hasError.value = true;
    emit('error', message);
    stopCamera();
  }
};

const captureFace = async () => {
  if (props.isUploading || isCapturing.value || !cameraReady.value) {
    return;
  }

  isCapturing.value = true;
  statusMessage.value = 'Capturing biometric image...';
  hasError.value = false;

  try {
    if (!videoElement.value || !canvasElement.value) {
      throw new Error('Capture elements are not ready.');
    }

    const readiness = await getCaptureReadiness();
    if (!readiness.ok) {
      const message = readiness.reasons.join(' ');
      statusMessage.value = `Capture check failed: ${message}`;
      hasError.value = true;
      emit('error', message);
      return;
    }

    if (readiness.warnings.length > 0) {
      statusMessage.value = `Capture ready: ${readiness.summary}`;
    }

    await livenessModelPromise;
    const stages: FaceLivenessStage[] = ['turn-left', 'turn-right', 'blink', 'smile'];

    for (const stage of stages) {
      let consecutiveMatches = 0;
      let blinkStartedOpen = false;
      const deadline = Date.now() + 15_000;
      statusMessage.value = livenessInstructions[stage];

      while (!cancelled && consecutiveMatches < 3) {
        if (Date.now() > deadline) {
          throw new Error(`${livenessInstructions[stage]} Verification timed out; please try again.`);
        }

        const detection = await faceapi
          .detectSingleFace(videoElement.value!)
          .withFaceLandmarks();
        const matched = Boolean(
          detection &&
          evaluateFaceLiveness(detection.landmarks.positions, stage),
        );
        if (stage === 'blink' && detection) {
          const openEyes = !evaluateFaceLiveness(
            detection.landmarks.positions,
            'blink',
          );
          blinkStartedOpen ||= openEyes;
        }
        consecutiveMatches =
          matched && (stage !== 'blink' || blinkStartedOpen)
            ? consecutiveMatches + 1
            : 0;
        await new Promise((resolve) => window.setTimeout(resolve, 120));
      }
    }

    const video = videoElement.value;
    const canvas = canvasElement.value;

    if (!video.videoWidth || !video.videoHeight) {
      throw new Error('Camera image is not ready yet.');
    }

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas context is unavailable.');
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
      throw new Error('Unable to crop captured image.');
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
      throw new Error('Captured image is invalid.');
    }

    const biometricHash = await hashFaceImage(imageData);
    const livenessAction = 'FACE_LIVENESS_TURN_LEFT_TURN_RIGHT_BLINK_SMILE';

    emit('image-captured', biometricHash, livenessAction);
    emit('biometric-hash', biometricHash, livenessAction);
    emit('raw-face-image', imageData, livenessAction);
    emit('upload-request', imageData, livenessAction);
    statusMessage.value = 'Liveness confirmed. Biometric hash generated.';
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to capture face.';
    statusMessage.value = message;
    hasError.value = true;
    emit('error', message);
  } finally {
    isCapturing.value = false;
  }
};

onMounted(() => {
  void startCamera();
});

onUnmounted(() => {
  stopCamera();
});
</script>

<style scoped>
.bio-face-capture {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 1.25rem;
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(125, 211, 252, 0.2);
  box-shadow: 0 20px 55px rgba(2, 6, 23, 0.28);
}

.capture-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.quality-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 0.5rem;
  width: 100%;
}

.quality-pill {
  border-radius: 999px;
  padding: 0.45rem 0.7rem;
  text-align: center;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: rgba(148, 163, 184, 0.1);
  border: 1px solid rgba(148, 163, 184, 0.18);
  color: #e2e8f0;
}

.quality-pill.good {
  background: rgba(34, 197, 94, 0.12);
  border-color: rgba(34, 197, 94, 0.4);
  color: #bbf7d0;
}

.quality-pill.warn {
  background: rgba(251, 191, 36, 0.12);
  border-color: rgba(251, 191, 36, 0.4);
  color: #fde68a;
}

.capture-kicker {
  margin: 0 0 0.3rem;
  color: #7dd3fc;
  font-size: 0.6rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.capture-header h3 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.25rem;
  letter-spacing: -0.04em;
}

.video-shell {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 18px;
  overflow: hidden;
  background: rgba(2, 6, 23, 0.72);
  border: 1px solid rgba(125, 211, 252, 0.14);
}

.capture-video,
.capture-canvas {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.capture-canvas {
  display: none;
}

.face-guide {
  position: absolute;
  inset: 12% 14%;
  border: 2px solid rgba(125, 211, 252, 0.8);
  border-radius: 24px;
  box-shadow: inset 0 0 0 9999px rgba(2, 6, 23, 0.22);
  pointer-events: none;
}

.status-message {
  min-height: 1.5rem;
  color: #dbeafe;
  font-size: 0.82rem;
}

.status-message.error {
  color: #fca5a5;
}

.capture-button {
  width: 100%;
  border: 1px solid rgba(34, 211, 238, 0.45);
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(6, 182, 212, 0.25), rgba(14, 116, 144, 0.42));
  color: #f0fdff;
  padding: 0.9rem 1rem;
  font-size: 0.76rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 700;
  cursor: pointer;
  transition: transform 150ms ease, opacity 150ms ease;
}

.capture-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.capture-button:not(:disabled):hover,
.capture-button:not(:disabled):focus-visible {
  transform: translateY(-1px);
  outline: none;
}
</style>
