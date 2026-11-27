<template>
  <div class="group-client-shell">
    <aside class="people-panel">
      <div class="panel-head">
        <div>
          <p class="eyebrow">People</p>
          <h3>Group room</h3>
        </div>
        <button type="button" class="mini-button" @click="openPeopleWindow">Open in window</button>
      </div>

      <div class="moderator-block">
        <div class="avatar moderator">I</div>
        <div>
          <small>Moderator</small>
          <strong>Ime</strong>
        </div>
      </div>

      <ul class="people-list">
        <li v-for="person in people" :key="person.id" class="person-row" :class="{ moderator: person.role === 'Moderator' }">
          <div class="avatar" :class="person.online ? 'online' : 'offline'">{{ person.name.charAt(0) }}</div>
          <div class="person-copy">
            <strong>{{ person.name }}</strong>
            <small>{{ person.role }}</small>
          </div>
          <span class="presence" :class="person.online ? 'live' : 'away">
            {{ person.online ? 'Live' : 'Away' }}
          </span>
        </li>
      </ul>
    </aside>

    <main class="group-panel">
      <header class="group-header">
        <div>
          <p class="eyebrow">Ime moderator</p>
          <h4>mesh group chat</h4>
        </div>
        <span class="room-tag" :class="{ live: connected }">{{ connected ? 'Room live' : 'Waiting' }}</span>
      </header>

      <div class="video-grid">
        <div class="video-card">
          <div class="video-label">Ime</div>
          <video ref="localVideo" autoplay playsinline muted></video>
          <img
            v-if="!cameraEnabled || !localReady"
            :src="imeOffAirImage"
            alt="Ime camera is off"
            class="fallback-image"
          />
          <div v-if="!localReady" class="video-overlay">{{ localStatus }}</div>
        </div>

        <div class="video-card">
          <div class="video-label">Group feed</div>
          <video ref="remoteVideo" autoplay playsinline></video>
          <div v-if="!remoteReady" class="video-overlay">{{ remoteStatus }}</div>
        </div>
      </div>

      <div class="chat-box">
        <div class="chat-toolbar">
          <span>Conversation</span>
          <span class="room-tag" :class="{ live: connected }">{{ connected ? 'live' : 'waiting' }}</span>
        </div>

        <div ref="chatBody" class="chat-body">
          <div
            v-for="(message, index) in messages"
            :key="`${message.sender}-${index}`"
            :class="['chat-message', message.sender === 'me' ? 'mine' : 'theirs']"
          >
            <span class="message-sender">{{ message.sender === 'me' ? 'You' : message.senderName }}</span>
            <span class="message-text">{{ message.text }}</span>
          </div>
        </div>

        <form class="chat-compose" @submit.prevent="sendMessage">
          <input v-model="draftMessage" type="text" placeholder="Type a message..." autocomplete="off" />
          <button type="submit" class="primary-button" :disabled="!connected || !draftMessage.trim()">Send</button>
        </form>
      </div>

      <div class="controls">
        <button type="button" class="secondary-button" :disabled="disabled || !cameraGranted" @click="toggleCamera">
          {{ cameraEnabled ? 'Camera off' : 'Camera on' }}
        </button>
        <button type="button" class="secondary-button" :disabled="disabled || !cameraGranted" @click="toggleMic">
          {{ micEnabled ? 'Mute mic' : 'Unmute mic' }}
        </button>
        <button type="button" class="primary-button" :disabled="disabled || !cameraGranted || !locationGranted" @click="toggleCall">
          {{ connected ? 'End room' : 'Start room' }}
        </button>
      </div>

      <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import imeOffAirImage from '@/assets/images/imeoffair.jpg';

type Person = {
  id: string;
  name: string;
  role: string;
  online: boolean;
};

const props = withDefaults(
  defineProps<{
    people?: Person[];
    autoStart?: boolean;
    disabled?: boolean;
    initialConnected?: boolean;
    remoteStream?: MediaStream | null;
  }>(),
  {
    people: () => [
      { id: 'ime', name: 'Ime', role: 'Moderator', online: true },
      { id: 'ava', name: 'Ava', role: 'Researcher', online: true },
      { id: 'noor', name: 'Noor', role: 'Field lead', online: true },
      { id: 'leo', name: 'Leo', role: 'Operator', online: false },
    ],
    autoStart: true,
    disabled: false,
    initialConnected: false,
    remoteStream: null,
  },
);

const emit = defineEmits<{
  (event: 'connect', value: boolean): void;
  (event: 'toggle-camera', enabled: boolean): void;
  (event: 'toggle-mic', enabled: boolean): void;
  (event: 'error', message: string): void;
}>();

const people = ref<Person[]>(props.people);
const localVideo = ref<HTMLVideoElement | null>(null);
const remoteVideo = ref<HTMLVideoElement | null>(null);
const chatBody = ref<HTMLElement | null>(null);
const draftMessage = ref('');
const cameraEnabled = ref(true);
const micEnabled = ref(true);
const localReady = ref(false);
const remoteReady = ref(false);
const connected = ref(props.initialConnected);
const cameraGranted = ref(false);
const locationGranted = ref(false);
const errorMessage = ref('');
const messages = ref<Array<{ sender: 'me' | 'them'; senderName: string; text: string }>>([
  { sender: 'them', senderName: 'Ava', text: 'Welcome to the team room. Ime is moderating.' },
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

  const popup = window.open('', 'group-client-people', 'width=780,height=680,noopener,noreferrer');
  if (!popup) {
    errorMessage.value = 'Please allow pop-ups to view the people window.';
    emit('error', errorMessage.value);
    return;
  }

  const listMarkup = people.value
    .map(
      (person) => `
        <li class="person-row">
          <div class="person-main">
            <span class="person-avatar">${person.name.charAt(0)}</span>
            <div>
              <strong>${person.name}</strong>
              <small>${person.role}</small>
            </div>
          </div>
          <span class="presence ${person.online ? 'live' : 'away'}">${person.online ? 'Live' : 'Away'}</span>
        </li>
      `,
    )
    .join('');

  popup.document.write(`<!doctype html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Group Room People</title>
        <style>
          :root { color-scheme: dark; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            min-height: 100vh;
            font-family: Arial, sans-serif;
            background: radial-gradient(circle at top, rgba(14,116,144,0.22), rgba(2,6,23,1) 42%);
            color: #e2f7ff;
          }
          .window-shell { max-width: 760px; margin: 32px auto; padding: 24px; border-radius: 24px; background: rgba(8,15,25,0.9); border: 1px solid rgba(125,211,252,0.2); box-shadow: 0 18px 32px rgba(2,6,23,0.4); }
          h1 { margin: 0 0 10px; font-size: 1.8rem; letter-spacing: 0.08em; text-transform: uppercase; }
          .subtitle { margin: 0 0 24px; color: rgba(191,219,254,0.8); letter-spacing: 0.12em; text-transform: uppercase; font-size: 0.68rem; }
          ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
          .person-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border: 1px solid rgba(125,211,252,0.16); border-radius: 14px; background: rgba(15,23,42,0.7); }
          .person-main { display: flex; align-items: center; gap: 12px; }
          .person-avatar { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(135deg, rgba(34,211,238,0.9), rgba(14,116,144,0.8)); color: #03131d; font-weight: 800; }
          .person-main strong { display: block; font-size: 1rem; }
          .person-main small { color: rgba(191,219,254,0.75); letter-spacing: 0.12em; text-transform: uppercase; font-size: 0.62rem; }
          .presence { padding: 0.4rem 0.65rem; border-radius: 999px; font-size: 0.6rem; letter-spacing: 0.12em; text-transform: uppercase; font-weight: 800; }
          .presence.live { background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.32); color: #bbf7d0; }
          .presence.away { background: rgba(148,163,184,0.12); border: 1px solid rgba(148,163,184,0.25); color: #dbeafe; }
        </style>
      </head>
      <body>
        <div class="window-shell">
          <h1>Ime group room</h1>
          <p class="subtitle">Moderator: Ime</p>
          <ul>${listMarkup}</ul>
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
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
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
  if (!audioTrack) return;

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
    messages.value.push({ sender: 'them', senderName: 'Noor', text: 'Moderator Ime opened the group room.' });
    scrollChatToBottom();
  } else {
    messages.value.push({ sender: 'me', senderName: 'You', text: 'Room closed. You can restart when ready.' });
    scrollChatToBottom();
  }
}

function sendMessage() {
  const value = draftMessage.value.trim();
  if (!value || !connected.value) return;

  messages.value.push({ sender: 'me', senderName: 'You', text: value });
  draftMessage.value = '';
  scrollChatToBottom();

  window.setTimeout(() => {
    messages.value.push({ sender: 'them', senderName: 'Ava', text: 'Received in the group room.' });
    scrollChatToBottom();
  }, 650);
}

async function requestLocationAccess() {
  if (!('geolocation' in navigator)) {
    locationGranted.value = false;
    errorMessage.value = 'Location access is required to enter the mesh.';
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
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Location access denied.';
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
  () => props.people,
  (nextPeople) => {
    people.value = nextPeople;
  },
  { immediate: true },
);

watch(
  () => props.remoteStream,
  (stream) => {
    syncRemoteVideo(stream ?? null);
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
.group-client-shell {
  display: grid;
  grid-template-columns: minmax(250px, 300px) minmax(0, 1fr);
  gap: 1rem;
  width: min(100%, 1180px);
  min-height: 760px;
  padding: 1.25rem;
  border-radius: 28px;
  border: 1px solid rgba(125, 211, 252, 0.28);
  background: linear-gradient(180deg, rgba(8, 15, 25, 0.98), rgba(2, 6, 23, 0.9));
  box-shadow: 0 24px 48px rgba(2, 6, 23, 0.42);
  color: #e2f7ff;
}

.people-panel,
.group-panel,
.video-card,
.chat-box {
  border-radius: 22px;
  border: 1px solid rgba(125, 211, 252, 0.2);
}

.people-panel {
  background: rgba(15, 23, 42, 0.72);
  padding: 0.9rem;
}

.panel-head,
.group-header,
.chat-toolbar,
.chat-compose,
.controls {
  display: flex;
  align-items: center;
}

.panel-head,
.group-header,
.chat-toolbar {
  justify-content: space-between;
}

.eyebrow {
  margin: 0 0 0.35rem;
  color: #67e8f9;
  letter-spacing: 0.22em;
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: uppercase;
}

h3,
h4 {
  margin: 0;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h3 { font-size: 1.5rem; }
h4 { font-size: 1.05rem; }

.mini-button,
.primary-button,
.secondary-button {
  border: 1px solid rgba(34, 211, 238, 0.55);
  border-radius: 999px;
  padding: 0.7rem 1rem;
  font-size: 0.68rem;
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

.mini-button,
.secondary-button {
  background: rgba(15, 23, 42, 0.7);
  color: #e2f7ff;
}

.primary-button {
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.9), rgba(8, 47, 73, 0.93));
  color: #f0fdf4;
}

button:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 18px rgba(34, 211, 238, 0.12);
}

.moderator-block {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 1rem 0 1rem;
  padding: 0.85rem 0.9rem;
  border-radius: 16px;
  background: rgba(8, 47, 73, 0.25);
  border: 1px solid rgba(34, 211, 238, 0.18);
}

.moderator-block small {
  display: block;
  margin-bottom: 0.1rem;
  color: rgba(191, 219, 254, 0.72);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.56rem;
}

.avatar {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.85), rgba(14, 116, 144, 0.9));
  color: #03131d;
  font-weight: 800;
}

.avatar.moderator {
  background: linear-gradient(135deg, rgba(52, 211, 153, 0.85), rgba(16, 185, 129, 0.82));
}

.avatar.online {
  box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.12);
}

.people-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.7rem;
}

.person-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem 0.65rem;
  border-radius: 14px;
  background: rgba(2, 6, 23, 0.42);
  border: 1px solid rgba(125, 211, 252, 0.1);
}

.person-row.moderator {
  border-color: rgba(34, 211, 238, 0.25);
  background: rgba(8, 47, 73, 0.22);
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
  font-size: 0.56rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.7);
}

.presence,
.room-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.32rem 0.54rem;
  border-radius: 999px;
  font-size: 0.52rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.presence.live,
.room-tag.live {
  background: rgba(52, 211, 153, 0.12);
  color: #bbf7d0;
  border: 1px solid rgba(52, 211, 153, 0.3);
}

.presence.away,
.room-tag {
  background: rgba(148, 163, 184, 0.12);
  color: #dbeafe;
  border: 1px solid rgba(148, 163, 184, 0.25);
}

.group-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.62);
}

.group-header {
  padding: 0.15rem 0.1rem 0;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.video-card {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: rgba(2, 6, 23, 0.9);
}

.video-label {
  position: absolute;
  top: 0.7rem;
  left: 0.8rem;
  z-index: 2;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(224, 242, 254, 0.9);
}

video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #020617;
}

.fallback-image {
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

.chat-box {
  overflow: hidden;
  background: rgba(2, 6, 23, 0.38);
}

.chat-toolbar {
  padding: 0.8rem 1rem;
  border-bottom: 1px solid rgba(125, 211, 252, 0.12);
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
  background: rgba(2, 6, 23, 0.32);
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
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.9), rgba(8, 47, 73, 0.93));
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
  color: #f8fafc;
  font-size: 0.82rem;
  word-break: break-word;
}

.chat-compose {
  gap: 0.75rem;
  padding: 0.8rem 1rem 1rem;
}

.chat-compose input {
  flex: 1;
  min-width: 0;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.82);
  color: #e2f7ff;
  padding: 0.75rem 0.9rem;
}

.chat-compose input:focus {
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
  .group-client-shell {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .video-grid {
    grid-template-columns: 1fr;
  }
}
</style>
