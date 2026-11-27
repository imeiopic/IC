<template>
  <div class="ime-group-chat">
    <div class="panel-header">
      <div>
        <p class="eyebrow">Mesh moderation</p>
        <h3>Ime group room</h3>
      </div>

      <button type="button" class="ghost-button" @click="openPeopleWindow">
        View people
      </button>
    </div>

    <div class="top-strip">
      <div class="moderator-card">
        <div class="moderator-avatar">I</div>
        <div>
          <span class="meta-label">Moderator</span>
          <strong>Ime</strong>
        </div>
      </div>

      <div class="header-stats">
        <span class="status-pill" :class="{ connected }">{{ connected ? 'Room live' : 'Waiting' }}</span>
        <span class="meta-badge">{{ participants.length }} members</span>
      </div>
    </div>

    <div class="entry-rules" aria-live="polite">
      <span class="rule-pill" :class="{ ok: cameraGranted }">Camera: {{ cameraGranted ? 'Enabled' : 'Required' }}</span>
      <span class="rule-pill" :class="{ ok: locationGranted }">Location: {{ locationGranted ? 'Enabled' : 'Required' }}</span>
    </div>

    <div class="chat-layout">
      <aside class="participant-panel">
        <div class="panel-title-row">
          <span>People</span>
          <span class="panel-counter">{{ participants.length }}</span>
        </div>

        <ul class="participant-list">
          <li v-for="person in participants" :key="person.id" class="participant-item" :class="{ moderator: person.role === 'Moderator' }">
            <div class="person-avatar" :class="person.online ? 'online' : 'offline'">
              {{ person.name.charAt(0) }}
            </div>

            <div class="person-copy">
              <strong>{{ person.name }}</strong>
              <small>{{ person.role }}</small>
            </div>

            <span class="presence-badge" :class="person.online ? 'online' : 'offline'">
              {{ person.online ? 'Live' : 'Away' }}
            </span>
          </li>
        </ul>
      </aside>

      <main class="conversation-panel">
        <div class="video-grid">
          <div class="video-panel">
            <div class="panel-label">Ime</div>
            <video ref="localVideo" autoplay playsinline muted class="local-video" />
            <img
              v-if="!cameraEnabled || !localReady"
              :src="imeOffAirImage"
              alt="Ime camera is off"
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

        <div class="chat-shell">
          <div class="chat-header">
            <span>Group chat</span>
            <span class="status-pill" :class="{ connected }">{{ connected ? 'live' : 'waiting' }}</span>
          </div>

          <div class="chat-body" ref="chatBody">
            <div
              v-for="(message, index) in messages"
              :key="`${message.sender}-${index}`"
              :class="['chat-message', message.sender === 'me' ? 'mine' : 'theirs']"
            >
              <span class="message-sender">{{ message.sender === 'me' ? 'You' : message.senderLabel }}</span>
              <span class="message-text">{{ message.text }}</span>
            </div>
          </div>

          <form class="chat-input-row" @submit.prevent="sendMessage">
            <input v-model="draftMessage" type="text" placeholder="Type a message..." autocomplete="off" />
            <button type="submit" class="primary-button" :disabled="!connected || !draftMessage.trim()">
              Send
            </button>
          </form>
        </div>
      </main>
    </div>

    <div class="controls">
      <button type="button" class="secondary-button" :disabled="disabled || !cameraGranted" @click="toggleCamera">
        {{ cameraEnabled ? 'Camera off' : 'Camera on' }}
      </button>

      <button type="button" class="secondary-button" :disabled="disabled || !cameraGranted" @click="toggleMic">
        {{ micEnabled ? 'Mute mic' : 'Unmute mic' }}
      </button>

      <button type="button" class="primary-button" :disabled="disabled || !cameraGranted || !locationGranted" @click="toggleCall">
        {{ connected ? 'End meeting' : 'Start meeting' }}
      </button>
    </div>

    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import imeOffAirImage from '@/assets/images/imeoffair.jpg';

type ParticipantRole = 'Moderator' | 'Researcher' | 'Operator' | 'Field lead';

type Participant = {
  id: string;
  name: string;
  role: ParticipantRole | string;
  online: boolean;
};

const props = withDefaults(
  defineProps<{
    label?: string;
    headline?: string;
    remoteLabel?: string;
    remoteStream?: MediaStream | null;
    autoStart?: boolean;
    disabled?: boolean;
    initialConnected?: boolean;
    participants?: Participant[];
  }>(),
  {
    label: 'IME LIVE CHAT',
    headline: 'Mesh conversation',
    remoteLabel: 'PEER',
    remoteStream: null,
    autoStart: true,
    disabled: false,
    initialConnected: false,
    participants: () => [
      { id: 'ime', name: 'Ime', role: 'Moderator', online: true },
      { id: 'ava', name: 'Ava', role: 'Researcher', online: true },
      { id: 'noor', name: 'Noor', role: 'Field lead', online: true },
      { id: 'leo', name: 'Leo', role: 'Operator', online: false },
    ],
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
const chatBody = ref<HTMLElement | null>(null);
const draftMessage = ref('');
const cameraEnabled = ref(true);
const micEnabled = ref(true);
const localReady = ref(false);
const remoteReady = ref(false);
const connected = ref(props.initialConnected);
const errorMessage = ref('');
const cameraGranted = ref(false);
const locationGranted = ref(false);
const participants = ref<Participant[]>(props.participants);
const messages = ref<Array<{ sender: 'me' | 'them'; senderLabel: string; text: string }>>([
  { sender: 'them', senderLabel: 'Ava', text: 'Welcome to the mesh. Ime is moderating.' },
]);

let localStream: MediaStream | null = null;

const localStatus = computed(() => {
  if (errorMessage.value) return 'Camera unavailable';
  return localReady.value ? 'Live' : 'Starting camera...';
});

const remoteStatus = computed(() => {
  return remoteReady.value ? 'Connected' : 'Waiting for room feed';
});

function openPeopleWindow() {
  if (typeof window === 'undefined') return;

  const popup = window.open('', 'ime-group-people', 'width=820,height=680,noopener,noreferrer');
  if (!popup) {
    errorMessage.value = 'Your browser blocked the people window. Please allow pop-ups.';
    emit('error', errorMessage.value);
    return;
  }

  const rows = participants.value
    .map(
      (person) => `
        <li class="member-row">
          <div class="member-meta">
            <span class="member-avatar">${person.name.charAt(0)}</span>
            <div>
              <strong>${person.name}</strong>
              <small>${person.role}</small>
            </div>
          </div>
          <span class="member-status ${person.online ? 'online' : 'offline'}">${person.online ? 'Live' : 'Away'}</span>
        </li>
      `,
    )
    .join('');

  popup.document.title = 'Ime Group Chat - People';
  popup.document.write(`<!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Ime Group Chat - People</title>
        <style>
          :root { color-scheme: dark; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            min-height: 100vh;
            font-family: 'Segoe UI', sans-serif;
            background: radial-gradient(circle at top, rgba(14,116,144,0.28), rgba(2,6,23,1) 40%);
            color: #e2f7ff;
          }
          .window-shell {
            max-width: 760px;
            margin: 32px auto;
            padding: 24px 28px 28px;
            border-radius: 22px;
            border: 1px solid rgba(125, 211, 252, 0.28);
            background: rgba(8, 15, 25, 0.92);
            box-shadow: 0 20px 38px rgba(2, 6, 23, 0.35);
          }
          h1 {
            margin: 0 0 10px;
            font-size: 1.8rem;
            letter-spacing: 0.08em;
            text-transform: uppercase;
          }
          .subtitle {
            margin: 0 0 24px;
            color: rgba(191, 219, 254, 0.8);
            letter-spacing: 0.08em;
            text-transform: uppercase;
            font-size: 0.72rem;
          }
          ul {
            list-style: none;
            margin: 0;
            padding: 0;
            display: grid;
            gap: 12px;
          }
          .member-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
            padding: 14px 16px;
            border-radius: 14px;
            border: 1px solid rgba(125, 211, 252, 0.2);
            background: rgba(15, 23, 42, 0.76);
          }
          .member-meta {
            display: flex;
            gap: 12px;
            align-items: center;
          }
          .member-avatar {
            width: 38px;
            height: 38px;
            display: grid;
            place-items: center;
            border-radius: 50%;
            background: linear-gradient(135deg, rgba(34,211,238,0.9), rgba(14,116,144,0.9));
            color: #03131d;
            font-weight: 800;
          }
          .member-meta strong {
            display: block;
            font-size: 1rem;
          }
          .member-meta small {
            color: rgba(191, 219, 254, 0.75);
            letter-spacing: 0.1em;
            text-transform: uppercase;
            font-size: 0.62rem;
          }
          .member-status {
            padding: 0.38rem 0.7rem;
            border-radius: 999px;
            font-size: 0.62rem;
            font-weight: 700;
            letter-spacing: 0.12em;
            text-transform: uppercase;
          }
          .member-status.online {
            background: rgba(52, 211, 153, 0.14);
            border: 1px solid rgba(52, 211, 153, 0.35);
            color: #bbf7d0;
          }
          .member-status.offline {
            background: rgba(100, 116, 139, 0.1);
            border: 1px solid rgba(148, 163, 184, 0.3);
            color: #e2e8f0;
          }
        </style>
      </head>
      <body>
        <div class="window-shell">
          <h1>Ime group room</h1>
          <p class="subtitle">Moderator: Ime</p>
          <ul>${rows}</ul>
        </div>
      </body>
    </html>
  `);
  popup.document.close();
}

function scrollChatToBottom() {
  nextTick(() => {
    if (chatBody.value) {
      chatBody.value.scrollTop = chatBody.value.scrollHeight;
    }
  });
}

async function startLocalStream() {
  if (localStream) {
    if (localVideo.value) {
      localVideo.value.srcObject = localStream;
      localReady.value = true;
    }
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

    cameraGranted.value = true;
    localReady.value = true;
  } catch (error: unknown) {
    cameraGranted.value = false;
    const message = error instanceof Error ? `Failed to access camera: ${error.message}` : 'Failed to access camera.';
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
  if (!cameraGranted.value || !locationGranted.value) {
    errorMessage.value = 'Camera and location access are required to enter the live chat.';
    emit('error', errorMessage.value);
    return;
  }

  connected.value = !connected.value;
  emit('connect', connected.value);

  if (connected.value) {
    messages.value.push({ sender: 'them', senderLabel: 'Noor', text: 'Moderator Ime opened the meeting room.' });
    scrollChatToBottom();
  } else {
    messages.value.push({ sender: 'me', senderLabel: 'You', text: 'Meeting closed. The room is waiting for the next session.' });
    scrollChatToBottom();
  }
}

function sendMessage() {
  const value = draftMessage.value.trim();
  if (!value || !connected.value) return;

  messages.value.push({ sender: 'me', senderLabel: 'You', text: value });
  draftMessage.value = '';
  scrollChatToBottom();

  window.setTimeout(() => {
    messages.value.push({ sender: 'them', senderLabel: 'Ava', text: 'Message received in the mesh room.' });
    scrollChatToBottom();
  }, 650);
}

async function requestLocationAccess() {
  if (!('geolocation' in navigator)) {
    locationGranted.value = false;
    errorMessage.value = 'Location access is required to enter the live mesh.';
    emit('error', errorMessage.value);
    return;
  }

  try {
    await new Promise<void>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        () => {
          locationGranted.value = true;
          resolve();
        },
        () => {
          locationGranted.value = false;
          reject(new Error('Location access denied. Enable GPS to join the live chat.'));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Location access denied.';
    errorMessage.value = message;
    emit('error', message);
  }
}

async function finalizeEntryAccess() {
  await Promise.allSettled([requestLocationAccess(), startLocalStream()]);
  cameraGranted.value = Boolean(localStream && localStream.getVideoTracks().length > 0);

  if (!cameraGranted.value || !locationGranted.value) {
    errorMessage.value = 'Camera and location access are required to enter the live chat.';
    emit('error', errorMessage.value);
  }
}

watch(
  () => props.remoteStream,
  (stream) => {
    syncRemoteVideo(stream ?? null);
  },
  { immediate: true },
);

watch(
  () => props.participants,
  (nextParticipants) => {
    participants.value = nextParticipants;
  },
  { immediate: true },
);

onMounted(() => {
  if (props.autoStart) {
    void finalizeEntryAccess();
  }
});

onUnmounted(() => {
  stopLocalStream();
  syncRemoteVideo(null);
});
</script>

<style scoped>
.ime-group-chat {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  width: min(100%, 1180px);
  padding: 1.5rem;
  border-radius: 28px;
  border: 1px solid rgba(125, 211, 252, 0.28);
  background: linear-gradient(180deg, rgba(8, 15, 25, 0.96), rgba(2, 6, 23, 0.9));
  box-shadow: 0 26px 50px rgba(2, 6, 23, 0.4);
  color: #e2f7ff;
}

.panel-header,
.top-strip,
.entry-rules,
.chat-header,
.controls,
.panel-title-row,
.chat-input-row,
.status-pill,
.header-stats {
  display: flex;
  align-items: center;
}

.panel-header,
.top-strip,
.chat-header,
.panel-title-row,
.chat-input-row {
  justify-content: space-between;
}

.panel-header {
  gap: 1rem;
}

.eyebrow {
  margin: 0 0 0.35rem;
  color: #67e8f9;
  letter-spacing: 0.24rem;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
}

h3 {
  margin: 0;
  font-size: clamp(1.4rem, 2vw, 2.2rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.ghost-button,
.primary-button,
.secondary-button {
  border: 1px solid rgba(34, 211, 238, 0.5);
  border-radius: 999px;
  padding: 0.8rem 1.15rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.ghost-button,
.secondary-button {
  background: rgba(15, 23, 42, 0.68);
  color: #e2f7ff;
}

.primary-button {
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.9), rgba(8, 47, 73, 0.92));
  color: #f0fdf4;
}

button:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 20px rgba(34, 211, 238, 0.14);
}

.top-strip {
  gap: 1rem;
  flex-wrap: wrap;
}

.moderator-card {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.9rem 1rem;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(15, 23, 42, 0.72);
}

.moderator-avatar {
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.8), rgba(8, 145, 178, 0.95));
  color: #03131d;
  font-weight: 900;
}

.meta-label {
  display: block;
  font-size: 0.6rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.75);
}

.moderator-card strong {
  font-size: 1.1rem;
}

.header-stats {
  gap: 0.7rem;
  flex-wrap: wrap;
}

.meta-badge,
.status-pill,
.panel-counter,
.rule-pill,
.presence-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
}

.meta-badge,
.rule-pill,
.panel-counter {
  padding: 0.45rem 0.7rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.68);
  color: rgba(224, 242, 254, 0.78);
  font-size: 0.54rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 700;
}

.status-pill {
  padding: 0.4rem 0.6rem;
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
  font-size: 0.54rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 700;
}

.status-pill.connected {
  background: rgba(52, 211, 153, 0.15);
  color: #bbf7d0;
}

.entry-rules {
  justify-content: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.rule-pill.ok {
  border-color: rgba(52, 211, 153, 0.35);
  background: rgba(16, 185, 129, 0.08);
  color: #bbf7d0;
}

.chat-layout {
  display: grid;
  grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
  gap: 1rem;
}

.participant-panel,
.conversation-panel,
.chat-shell,
.video-panel {
  border-radius: 22px;
  border: 1px solid rgba(125, 211, 252, 0.2);
}

.participant-panel {
  background: rgba(15, 23, 42, 0.76);
  padding: 0.9rem 0.8rem 0.7rem;
}

.panel-title-row {
  margin-bottom: 0.8rem;
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(224, 242, 254, 0.8);
}

.participant-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.7rem;
}

.participant-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem 0.65rem;
  border-radius: 14px;
  background: rgba(2, 6, 23, 0.42);
  border: 1px solid rgba(125, 211, 252, 0.1);
}

.participant-item.moderator {
  border-color: rgba(34, 211, 238, 0.22);
  background: rgba(8, 47, 73, 0.28);
}

.person-avatar {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.9), rgba(14, 116, 144, 0.8));
  color: #03131d;
  font-weight: 800;
}

.person-avatar.online {
  box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.12);
}

.person-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.person-copy strong {
  font-size: 0.8rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.person-copy small {
  font-size: 0.55rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.7);
}

.presence-badge {
  padding: 0.3rem 0.5rem;
  font-size: 0.54rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 700;
}

.presence-badge.online {
  background: rgba(52, 211, 153, 0.12);
  color: #bbf7d0;
}

.presence-badge.offline {
  background: rgba(100, 116, 139, 0.09);
  color: #dfeaf6;
}

.conversation-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.62);
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.video-panel {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: rgba(2, 6, 23, 0.9);
}

.panel-label {
  position: absolute;
  top: 0.75rem;
  left: 0.8rem;
  z-index: 2;
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 700;
  color: rgba(224, 242, 254, 0.9);
}

video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #020617;
}

.video-fallback {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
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
  color: rgba(224, 242, 254, 0.92);
  letter-spacing: 0.12em;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
}

.chat-shell {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(2, 6, 23, 0.38);
}

.chat-header {
  padding: 0.8rem 1rem;
  border-bottom: 1px solid rgba(125, 211, 252, 0.14);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #dfeefc;
}

.chat-body {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  max-height: 220px;
  overflow-y: auto;
  padding: 1rem;
  background: rgba(2, 6, 23, 0.34);
}

.chat-message {
  display: flex;
  flex-direction: column;
  max-width: 75%;
  padding: 0.7rem 0.8rem;
  border-radius: 14px;
}

.chat-message.mine {
  align-self: flex-end;
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.9), rgba(8, 47, 73, 0.92));
  border-bottom-right-radius: 4px;
}

.chat-message.theirs {
  align-self: flex-start;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(125, 211, 252, 0.12);
  border-bottom-left-radius: 4px;
}

.message-sender {
  margin-bottom: 0.2rem;
  font-size: 0.54rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.8;
}

.message-text {
  line-height: 1.5;
  font-size: 0.82rem;
  color: #f8fafc;
  word-break: break-word;
}

.chat-input-row {
  gap: 0.75rem;
  padding: 0.8rem 1rem 1rem;
}

.chat-input-row input {
  flex: 1;
  min-width: 0;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.82);
  color: #e2f7ff;
  padding: 0.75rem 0.9rem;
}

.chat-input-row input:focus {
  outline: 1px solid rgba(125, 211, 252, 0.5);
}

.controls {
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.error-message {
  margin: 0;
  text-align: center;
  color: #fca5a5;
  font-size: 0.8rem;
}

@media (max-width: 900px) {
  .chat-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .video-grid {
    grid-template-columns: 1fr;
  }

  .ime-group-chat {
    padding: 1rem;
  }
}
</style>
