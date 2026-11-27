<template>
  <section class="my-peers-shell">
    <header class="panel-header">
      <div>
        <p class="eyebrow">MY WORLD / INTERACTION</p>
        <h2>NODE SIGNAL EXCHANGE</h2>
      </div>
      <button type="button" class="primary-button" @click="$emit('scan-peer')">SCAN PEER</button>
    </header>

    <div class="stats-grid">
      <div class="stat-box">
        <span class="label">ACTIVE LINKS</span>
        <strong>{{ activePeers }}</strong>
      </div>
      <div class="stat-box">
        <span class="label">PENDING CHECKS</span>
        <strong>{{ pendingPeers }}</strong>
      </div>
      <div class="stat-box">
        <span class="label">EARNED TRUST</span>
        <strong>{{ trustScore }}%</strong>
      </div>
    </div>

    <div class="peer-list">
      <article v-for="peer in peers" :key="peer.id" class="peer-card" :class="{ online: peer.online }">
        <div class="peer-topline">
          <div>
            <div class="peer-id">{{ peer.id }}</div>
            <div class="peer-region">{{ peer.region }}</div>
          </div>
          <span class="peer-status">{{ peer.online ? 'ONLINE' : 'STANDBY' }}</span>
        </div>

        <div class="peer-body">
          <div class="peer-meta">THREAD {{ peer.thread }}</div>
          <div class="peer-meta">LATENCY {{ peer.latency }} ms</div>
        </div>

        <textarea
          v-model="peerMessages[peer.id]"
          class="peer-message"
          :placeholder="`Transmit to ${peer.id}`"
        />

        <div class="action-row">
          <button type="button" class="small-button" @click="sendMessage(peer.id)">PING NODE</button>
          <button type="button" class="ghost-button" @click="verifyPeer(peer.id)">VERIFY</button>
        </div>

        <div v-if="sentMessages[peer.id]" class="sent-message">{{ sentMessages[peer.id] }}</div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

type Peer = {
  id: string;
  region: string;
  online: boolean;
  latency: number;
  thread: string;
};

const peers = ref<Peer[]>([
  { id: 'CLE-NODE-09', region: 'Cleveland', online: true, latency: 58, thread: '12' },
  { id: 'LDN-NODE-42', region: 'London', online: false, latency: 128, thread: '06' },
  { id: 'NYC-NODE-17', region: 'New York', online: true, latency: 74, thread: '09' },
  { id: 'TYO-NODE-31', region: 'Tokyo', online: true, latency: 91, thread: '18' },
]);

const peerMessages = ref<Record<string, string>>({});
const sentMessages = ref<Record<string, string>>({});

const activePeers = computed(() => peers.value.filter((peer) => peer.online).length);
const pendingPeers = computed(() => peers.value.filter((peer) => !peer.online).length);
const trustScore = computed(() => Math.min(99, Math.round((activePeers.value / peers.value.length) * 100)));

function sendMessage(peerId: string) {
  const content = peerMessages.value[peerId]?.trim();
  if (!content) {
    sentMessages.value[peerId] = `Pending payload for ${peerId}: ready to transmit.`;
    return;
  }

  sentMessages.value[peerId] = `Signal delivered to ${peerId}: “${content}”`;
  peerMessages.value[peerId] = '';
}

function verifyPeer(peerId: string) {
  sentMessages.value[peerId] = `Verification protocol accepted for ${peerId}. Trust score elevated.`;
}
</script>

<style scoped>
.my-peers-shell {
  display: grid;
  gap: 1.25rem;
  padding: 1.25rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 24px;
  background: rgba(5, 10, 18, 0.82);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.eyebrow {
  margin: 0;
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #7dd3fc;
}

h2 {
  margin: 0.3rem 0 0;
  color: #ecfeff;
  font-size: clamp(1.5rem, 2vw, 2.1rem);
  letter-spacing: 0.08em;
}

.primary-button,
.small-button,
.ghost-button {
  border-radius: 999px;
  cursor: pointer;
  border: 1px solid rgba(125, 211, 252, 0.3);
  transition: 0.2s ease;
}

.primary-button {
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #02202c;
  padding: 0.7rem 1.1rem;
  font-weight: 800;
}

.small-button {
  background: rgba(34, 211, 238, 0.14);
  color: #ecfeff;
  padding: 0.55rem 0.8rem;
}

.ghost-button {
  background: transparent;
  color: #dbeafe;
  padding: 0.55rem 0.8rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 0.75rem;
}

.stat-box {
  display: grid;
  gap: 0.2rem;
  padding: 0.9rem 1rem;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.18);
}

.label {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(165, 243, 252, 0.8);
}

.stat-box strong {
  font-size: 1.4rem;
  color: #f0f9ff;
}

.peer-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.peer-card {
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.18);
  background: rgba(11, 18, 29, 0.9);
}

.peer-card.online {
  box-shadow: inset 0 0 0 1px rgba(74, 222, 128, 0.2);
}

.peer-topline,
.action-row,
.peer-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.peer-id {
  color: #f0f9ff;
  font-weight: 800;
}

.peer-region,
.peer-meta {
  color: rgba(224, 242, 254, 0.72);
  font-size: 0.75rem;
}

.peer-status {
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(125, 211, 252, 0.18);
  color: #a5f3fc;
  font-size: 0.62rem;
  letter-spacing: 0.1em;
}

.peer-message {
  width: 100%;
  min-height: 86px;
  resize: vertical;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.7);
  color: #f0f9ff;
  padding: 0.7rem 0.8rem;
}

.sent-message {
  color: #a7f3d0;
  font-size: 0.78rem;
  line-height: 1.5;
}
</style>
