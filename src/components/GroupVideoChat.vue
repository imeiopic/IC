<template>
  <div class="group-video-chat">
    <header class="group-video-chat__header">
      <div>
        <p class="eyebrow">mesh room</p>
        <h3>{{ groupName }}</h3>
      </div>

      <div class="header-meta">
        <span class="status-pill" :class="{ connected }">{{ connected ? 'room live' : 'standby' }}</span>
        <span class="member-meta">{{ participants.length }} members</span>
      </div>
    </header>

    <div class="group-video-chat__layout">
      <GroupVideoChatMemberList :participants="participants" />

      <main class="conversation-panel">
        <div class="video-grid">
          <div class="video-panel">
            <div class="panel-label">You</div>
            <video ref="localVideo" autoplay playsinline muted class="local-video" />
            <img
              v-if="!cameraEnabled || !localReady"
              :src="imeOffAirImage"
              alt="Video camera is off"
              class="video-fallback"
            />
            <div v-if="!localReady" class="video-overlay">{{ localStatus }}</div>
          </div>

          <div class="video-panel">
            <div class="panel-label">Room feed</div>
            <video ref="remoteVideo" autoplay playsinline class="remote-video" />
            <div v-if="!remoteReady" class="video-overlay">{{ remoteStatus }}</div>
          </div>
        </div>

        <div class="chat-card">
          <div class="chat-card__header">
            <span>Session feed</span>
            <span class="chat-meta">{{ messages.length }} updates</span>
          </div>

          <div class="chat-thread" ref="chatThread">
            <div
              v-for="(message, index) in messages"
              :key="`${message.sender}-${index}`"
              :class="['chat-bubble', message.sender === 'me' ? 'mine' : 'theirs']"
            >
              <span class="chat-bubble__sender">{{ message.sender === 'me' ? 'You' : message.senderName }}</span>
              <span class="chat-bubble__text">{{ message.text }}</span>
            </div>
          </div>

          <GroupVideoChatComposer
            v-model="draftMessage"
            :disabled="!connected"
            @send="sendMessage"
          />
        </div>
      </main>
    </div>

    <div class="control-row">
      <button type="button" class="secondary-button" :disabled="!cameraSupported" @click="toggleCamera">
        {{ cameraEnabled ? 'Camera off' : 'Camera on' }}
      </button>

      <button type="button" class="secondary-button" :disabled="!cameraSupported" @click="toggleMic">
        {{ micEnabled ? 'Mute mic' : 'Unmute mic' }}
      </button>

      <button type="button" class="secondary-button" @click="copyJoinLink">
        {{ copyStatus === 'copied' ? 'Link copied' : 'Copy join link' }}
      </button>

      <button type="button" class="primary-button" :disabled="!cameraSupported" @click="toggleCall">
        {{ connected ? 'End meeting' : 'Start meeting' }}
      </button>
    </div>

    <p v-if="copyStatusMessage" class="copy-status" :class="{ success: copyStatus === 'copied' }">{{ copyStatusMessage }}</p>
    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import imeOffAirImage from '@/assets/images/imeoffair.jpg';
import GroupVideoChatMemberList, { type Member } from './GroupVideoChatMemberList.vue';
import GroupVideoChatComposer from './GroupVideoChatComposer.vue';

const props = withDefaults(
  defineProps<{
    groupName?: string;
    participants?: Member[];
    remoteStream?: MediaStream | null;
    autoStart?: boolean;
    initialConnected?: boolean;
  }>(),
  {
    groupName: 'SOVEREIGN_01',
    participants: () => [
      { id: 'ime', name: 'Ime', role: 'Moderator', online: true },
      { id: 'ava', name: 'Ava', role: 'Researcher', online: true },
      { id: 'noor', name: 'Noor', role: 'Field lead', online: true },
      { id: 'leo', name: 'Leo', role: 'Operator', online: false },
    ],
    remoteStream: null,
    autoStart: true,
    initialConnected: false,
  },
);

const emit = defineEmits<{
  (event: 'connect', connected: boolean): void;
  (event: 'toggle-camera', enabled: boolean): void;
  (event: 'toggle-mic', enabled: boolean): void;
  (event: 'error', message: string): void;
}>();

const localVideo = ref<HTMLVideoElement | null>(null);
const remoteVideo = ref<HTMLVideoElement | null>(null);
const chatThread = ref<HTMLElement | null>(null);
const cameraEnabled = ref(true);
const micEnabled = ref(true);
const localReady = ref(false);
const remoteReady = ref(false);
const connected = ref(props.initialConnected);
const errorMessage = ref('');
const cameraSupported = ref(true);
const copyStatus = ref<'idle' | 'copied' | 'error'>('idle');
const copyStatusMessage = ref('');
const draftMessage = ref('');
const messages = ref<Array<{ sender: 'me' | 'them'; senderName: string; text: string }>>([
  { sender: 'them', senderName: 'Ava', text: 'Mission room synced. We are preparing the mesh briefing.' },
  { sender: 'me', senderName: 'You', text: 'Signal received. Opening the operator channel now.' },
]);

let localStream: MediaStream | null = null;

const localStatus = computed(() => {
  if (errorMessage.value) return 'Camera unavailable';
  return localReady.value ? 'Live' : 'Starting camera...';
});

const remoteStatus = computed(() => {
  return remoteReady.value ? 'Connected' : 'Waiting for room feed';
});

async function startLocalStream() {
  if (localStream) {
    syncLocalVideo(localStream);
    localReady.value = true;
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    const message = 'This browser does not support local camera access.';
    errorMessage.value = message;
    emit('error', message);
    cameraSupported.value = false;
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

    syncLocalVideo(localStream);
    localReady.value = true;
    cameraSupported.value = true;
  } catch (error: unknown) {
    const message = error instanceof Error ? `Camera access failed: ${error.message}` : 'Camera access failed.';
    errorMessage.value = message;
    emit('error', message);
    cameraSupported.value = false;
  }
}

function syncLocalVideo(stream: MediaStream | null) {
  const video = localVideo.value;
  if (!video) return;

  video.srcObject = stream;
  if (stream) {
    void video.play().catch(() => undefined);
    video.style.transform = 'scaleX(-1)';
  } else {
    video.style.transform = '';
  }
}

function syncRemoteVideo(stream: MediaStream | null) {
  const video = remoteVideo.value;
  if (!video) return;

  video.srcObject = stream;
  remoteReady.value = Boolean(stream);
  if (stream) {
    void video.play().catch(() => undefined);
  }
}

function stopLocalStream() {
  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }

  syncLocalVideo(null);
  localReady.value = false;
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
  if (!audioTrack) return;

  micEnabled.value = !micEnabled.value;
  audioTrack.enabled = micEnabled.value;
  emit('toggle-mic', micEnabled.value);
}

async function toggleCall() {
  if (!connected.value && !localReady.value) {
    await startLocalStream();
  }

  connected.value = !connected.value;
  emit('connect', connected.value);
}

function sendMessage() {
  const value = draftMessage.value.trim();
  if (!value) return;

  messages.value.push({
    sender: 'me',
    senderName: 'You',
    text: value,
  });
  draftMessage.value = '';

  nextTick(() => {
    if (chatThread.value) {
      chatThread.value.scrollTop = chatThread.value.scrollHeight;
    }
  });
}

function buildJoinLink(): string {
  const roomId = encodeURIComponent((props.groupName || 'IME_LIVE').trim().replace(/\s+/g, '_').toUpperCase());
  const timestamp = new Date().toISOString();
  return `${window.location.origin}/meetme?room=${roomId}&ts=${encodeURIComponent(timestamp)}`;
}

async function copyJoinLink() {
  const joinLink = buildJoinLink();

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(joinLink);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = joinLink;
      textArea.setAttribute('readonly', 'true');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textArea);

      if (!copied) {
        throw new Error('Clipboard API blocked.');
      }
    }

    copyStatus.value = 'copied';
    copyStatusMessage.value = 'Invite link copied to your clipboard.';
    window.setTimeout(() => {
      copyStatus.value = 'idle';
      copyStatusMessage.value = '';
    }, 2200);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to copy the invite link.';
    copyStatus.value = 'error';
    copyStatusMessage.value = `Could not share the join link automatically: ${message}`;
    errorMessage.value = copyStatusMessage.value;
    emit('error', copyStatusMessage.value);
  }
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
.group-video-chat {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.2rem;
  border-radius: 24px;
  border: 1px solid rgba(103, 232, 249, 0.2);
  background: rgba(8, 15, 25, 0.9);
  box-shadow: 0 18px 34px rgba(2, 6, 23, 0.28);
}

.group-video-chat__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.eyebrow {
  margin: 0 0 0.35rem;
  color: #67e8f9;
  font-size: 0.7rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  font-weight: 700;
}

h3 {
  margin: 0;
  font-size: clamp(1.2rem, 2vw, 2.1rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #e0f2fe;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  flex-wrap: wrap;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(15, 23, 42, 0.8);
  color: #cbd5e1;
}

.status-pill.connected {
  border-color: rgba(16, 185, 129, 0.32);
  background: rgba(16, 185, 129, 0.12);
  color: #a7f3d0;
}

.member-meta {
  color: #7dd3fc;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.group-video-chat__layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 1rem;
}

.conversation-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.video-panel {
  position: relative;
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: linear-gradient(135deg, rgba(9, 18, 31, 0.9), rgba(15, 23, 42, 0.88));
  aspect-ratio: 4 / 3;
}

video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: rgba(15, 23, 42, 0.88);
  display: block;
}

.video-fallback {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.8) brightness(0.72);
}

.panel-label {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 1;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.75);
  border: 1px solid rgba(103, 232, 249, 0.2);
  color: #dff8ff;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.video-overlay {
  position: absolute;
  inset: auto 0.75rem 0.75rem 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 2.2rem;
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.72);
  border: 1px solid rgba(103, 232, 249, 0.14);
  color: #dff8ff;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 0.64rem;
}

.chat-card {
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(2, 6, 23, 0.7);
  overflow: hidden;
}

.chat-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.8rem 1rem;
  background: rgba(15, 23, 42, 0.8);
  border-bottom: 1px solid rgba(103, 232, 249, 0.12);
  color: #dff8ff;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.chat-meta {
  color: #86efac;
}

.chat-thread {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 170px;
  max-height: 260px;
  overflow-y: auto;
  padding: 1rem;
  background: rgba(2, 6, 23, 0.65);
}

.chat-bubble {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  max-width: 82%;
}

.chat-bubble.mine {
  align-self: flex-end;
}

.chat-bubble.theirs {
  align-self: flex-start;
}

.chat-bubble__sender {
  color: #94a3b8;
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.chat-bubble__text {
  padding: 0.8rem 0.9rem;
  border-radius: 14px;
  color: #ecfeff;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(103, 232, 249, 0.12);
}

.chat-bubble.mine .chat-bubble__text {
  border-color: rgba(250, 204, 21, 0.28);
  background: rgba(250, 204, 21, 0.12);
}

.control-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.secondary-button,
.primary-button {
  appearance: none;
  border: 1px solid rgba(103, 232, 249, 0.2);
  border-radius: 12px;
  padding: 0.8rem 1rem;
  background: rgba(15, 23, 42, 0.9);
  color: #e2f7ff;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
}

.primary-button {
  border-color: rgba(34, 211, 238, 0.3);
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(14, 116, 144, 0.5));
}

.secondary-button:disabled,
.primary-button:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.copy-status {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.8rem;
}

.copy-status.success {
  color: #86efac;
}

.error-message {
  margin: 0;
  color: #fca5a5;
  font-size: 0.78rem;
}

@media (max-width: 820px) {
  .group-video-chat__layout {
    grid-template-columns: 1fr;
  }

  .video-grid {
    grid-template-columns: 1fr;
  }

  .group-video-chat__header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
