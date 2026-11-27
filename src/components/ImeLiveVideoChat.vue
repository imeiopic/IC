<template>
  <div class="ime-live-video-chat">
    <div class="heading">
      <p class="eyebrow">{{ label }}</p>
      <h3>{{ headline }}</h3>
    </div>

    <div class="video-grid">
      <div class="video-panel">
        <div class="panel-label">YOU</div>
        <video ref="localVideo" autoplay playsinline muted />
        <img
          v-if="!cameraEnabled || !localReady"
          :src="imeOffAirImage"
          alt="Ime camera is off"
          class="video-fallback"
        />
        <div v-if="!localReady" class="video-overlay">{{ localStatus }}</div>
      </div>

      <div class="video-panel">
        <div class="panel-label">{{ remoteLabel }}</div>
        <video ref="remoteVideo" autoplay playsinline />
        <div v-if="!remoteReady" class="video-overlay">{{ remoteStatus }}</div>
      </div>
    </div>

    <div class="controls">
      <button type="button" class="secondary-button" :disabled="disabled" @click="toggleCamera">
        {{ cameraEnabled ? 'Camera Off' : 'Camera On' }}
      </button>

      <button type="button" class="secondary-button" :disabled="disabled" @click="toggleMic">
        {{ micEnabled ? 'Mute Mic' : 'Unmute Mic' }}
      </button>

      <button type="button" class="primary-button" :disabled="disabled" @click="toggleCall">
        {{ connected ? 'End Call' : 'Start Call' }}
      </button>
    </div>

    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import imeOffAirImage from '@/assets/images/imeoffair.jpg';

const props = withDefaults(
  defineProps<{
    label?: string;
    headline?: string;
    remoteLabel?: string;
    remoteStream?: MediaStream | null;
    autoStart?: boolean;
    disabled?: boolean;
    initialConnected?: boolean;
  }>(),
  {
    label: 'LIVE VIDEO CHAT',
    headline: 'Mesh conversation',
    remoteLabel: 'PEER',
    remoteStream: null,
    autoStart: true,
    disabled: false,
    initialConnected: false,
  },
);

const emit = defineEmits<{
  (event: 'connect', value: boolean): void;
  (event: 'toggle-camera', enabled: boolean): void;
  (event: 'toggle-mic', enabled: boolean): void;
  (event: 'error', message: string): void;
}>();

const localVideo = ref<HTMLVideoElement | null>(null);
const remoteVideo = ref<HTMLVideoElement | null>(null);
const cameraEnabled = ref(true);
const micEnabled = ref(true);
const localReady = ref(false);
const remoteReady = ref(false);
const connected = ref(props.initialConnected);
const errorMessage = ref('');
let localStream: MediaStream | null = null;

const localStatus = computed(() => {
  if (errorMessage.value) return 'Camera unavailable';
  return localReady.value ? 'Live' : 'Starting camera...';
});

const remoteStatus = computed(() => {
  return remoteReady.value ? 'Connected' : 'Waiting for peer';
});

async function startLocalStream() {
  if (localStream) {
    if (localVideo.value) {
      localVideo.value.srcObject = localStream;
    }
    localReady.value = true;
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    const message = 'This browser does not support camera access.';
    errorMessage.value = message;
    emit('error', message);
    return;
  }

  try {
    localStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
      audio: true,
    });

    if (localVideo.value) {
      localVideo.value.srcObject = localStream;
      await localVideo.value.play().catch(() => undefined);
      localVideo.value.style.transform = 'scaleX(-1)';
    }

    localReady.value = true;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? `Failed to access camera: ${error.message}` : 'Failed to access camera.';
    errorMessage.value = message;
    emit('error', message);
  }
}

function stopLocalStream() {
  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }

  if (localVideo.value) {
    localVideo.value.srcObject = null;
    localVideo.value.style.transform = '';
  }

  localReady.value = false;
}

function syncRemoteVideo(stream: MediaStream | null) {
  if (!remoteVideo.value) return;

  remoteVideo.value.srcObject = stream;
  remoteReady.value = Boolean(stream);
}

function toggleCamera() {
  if (!localStream) {
    void startLocalStream();
    return;
  }

  const videoTrack = localStream.getVideoTracks()[0];
  if (!videoTrack) {
    void startLocalStream();
    return;
  }

  cameraEnabled.value = !cameraEnabled.value;
  videoTrack.enabled = cameraEnabled.value;
  emit('toggle-camera', cameraEnabled.value);
}

function toggleMic() {
  if (!localStream) {
    void startLocalStream();
    return;
  }

  const audioTrack = localStream.getAudioTracks()[0];
  if (!audioTrack) {
    return;
  }

  micEnabled.value = !micEnabled.value;
  audioTrack.enabled = micEnabled.value;
  emit('toggle-mic', micEnabled.value);
}

function toggleCall() {
  connected.value = !connected.value;
  emit('connect', connected.value);
}

watch(
  () => props.remoteStream,
  (stream) => {
    syncRemoteVideo(stream ?? null);
  },
  { immediate: true },
);

onMounted(() => {
  if (props.autoStart) {
    void startLocalStream();
  }
});

onUnmounted(() => {
  stopLocalStream();
  syncRemoteVideo(null);
});
</script>

<style scoped>
.ime-live-video-chat {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: min(100%, 760px);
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

.video-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.video-panel {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(15, 23, 42, 0.96);
}

.panel-label {
  position: absolute;
  top: 0.7rem;
  left: 0.8rem;
  z-index: 2;
  color: rgba(224, 242, 254, 0.9);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

video {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  background: #020617;
}

.video-fallback {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  filter: grayscale(1) saturate(0.7) brightness(0.7);
  background: #020617;
}

.video-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(2, 6, 23, 0.52);
  color: rgba(224, 242, 254, 0.9);
  letter-spacing: 0.12em;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
}

.controls {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

button {
  border: 1px solid rgba(34, 211, 238, 0.6);
  border-radius: 999px;
  padding: 0.8rem 1.15rem;
  font-size: 0.76rem;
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

@media (max-width: 680px) {
  .video-grid {
    grid-template-columns: 1fr;
  }
}
</style>
