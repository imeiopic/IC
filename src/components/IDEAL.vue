<template>
  <div class="ideal-viewport" @mousemove="trackSpatialPressure">
    <header class="ideal-header">
      <div class="logo-pulse">IOPIC: IDEAL</div>
      <div class="thread-status">
        <span v-for="t in 16" :key="t" :class="{ 'active': activeThreads[t-1] }"></span>
      </div>
    </header>

    <main class="ideal-canvas">
      <div class="spatial-layer">
        <RoomMap />
      </div>

      <aside class="interaction-sidebar">
        <div v-if="peerHandshakeActive" class="protocol-panel">
          <div class="protocol-header">P2P HANDSHAKE // {{ peerLabel }}</div>
          <div class="protocol-summary">
            <div><span>Current Frame</span><strong>{{ frameLabel }}</strong></div>
            <div><span>Local Origin</span><strong>{{ localOriginLabel }}</strong></div>
            <div><span>My Identity</span><strong>{{ currentNodeId }}</strong></div>
            <div><span>Peer</span><strong>{{ remotePeerId }}</strong></div>
          </div>

          <div class="thread-list">
            <div v-for="step in handshakeSteps" :key="step.id" class="thread-item" :class="{ 'complete': step.complete }">
              <div class="thread-label">{{ step.id }}</div>
              <div>
                <div class="thread-title">{{ step.title }}</div>
                <div class="thread-detail">{{ step.detail }}</div>
              </div>
            </div>
          </div>
        </div>

        <EntityOrderTaker v-if="showCommerce && entityMenuEnabled" />
        <div v-else-if="showCommerce" class="access-denied">
          Access denied: instance is outside the entity's 3D interaction volume or IDEAL authentication is invalid.
        </div>
        <VideoChat v-if="peerHandshakeActive" />
      </aside>
    </main>

    <footer class="ideal-footer">
      <div class="coordinate-grounding">
        X: {{ spatialCoords.x }} | Y: {{ spatialCoords.y }} | Z: {{ spatialCoords.z }}
      </div>
      <div class="logic-signature">I = VR² | Grounded: {{ currentDateTime }} | {{ peerStatus }} | {{ menuStatus }}</div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import { auth } from '@/firebase';
import { subscribeToPeerConnections } from '@/utils/peerConnections';
import { useEntityAccess } from '@/composables/useEntityAccess';
import RoomMap from './RoomMap.vue';
import EntityOrderTaker from './EntityOrderTaker.vue';
import VideoChat from './VideoChat.vue';

const spatialCoords = reactive({ x: 0, y: 0, z: 0 });
const peerConnections = ref<any[]>([]);
let unsubscribePeerConnections: (() => void) | null = null;

const activeThreads = computed(() => {
  const level = peerStatus.value;
  const activeCount = level === 'CONNECTED' ? 16 : level === 'READY' ? 12 : level === 'PENDING' ? 6 : 3;
  return Array.from({ length: 16 }, (_, index) => index < activeCount);
});
const showCommerce = computed(() => entityAccessState.value.menuUnlocked && peerStatus.value === 'CONNECTED');
const peerHandshakeActive = computed(() => Boolean(latestPeerConnection.value) || peerStatus.value !== 'PENDING');

const entityBounds = ref({
  id: 'entity-ideal-menu',
  minBound: { x: 0, y: 0, z: 0 },
  maxBound: { x: 120, y: 120, z: 60 },
  menuEnabled: true,
  allowedInstanceIds: [],
});

const currentInstance = computed(() => ({
  id: currentNodeId.value,
  position: {
    x: spatialCoords.x,
    y: spatialCoords.y,
    z: spatialCoords.z,
  },
  isAuthenticated: Boolean(currentUser.value),
  isConnected: peerStatus.value === 'READY' || peerStatus.value === 'CONNECTED',
  trustedByEntity: true,
}));

const { state: entityAccessState, menuStatus } = useEntityAccess(currentInstance, entityBounds);

const currentUser = computed(() => auth.currentUser);
const currentNodeId = computed(() => currentUser.value?.uid || 'AWAITING_SIGHTING');
const latestPeerConnection = computed(() => {
  if (!peerConnections.value.length) return null;
  return [...peerConnections.value].sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0))[0];
});
const peerStatus = computed(() => latestPeerConnection.value?.status || 'PENDING');
const localOriginLabel = computed(() => `Earth (${currentUser.value?.uid ? currentUser.value.uid.slice(0, 4).toUpperCase() : '0000'})`);
const remotePeerId = computed(() => {
  const latest = latestPeerConnection.value;
  if (!latest) return 'Awaiting peer handshake';
  const target = [latest.initiatorId, latest.peerId].find((id) => id && id !== currentUser.value?.uid);
  return target ? `NODE_${target.slice(0, 8)}` : 'Peer Node';
});
const peerLabel = computed(() => remotePeerId.value || 'Awaiting peer handshake');
const frameLabel = computed(() => {
  const status = peerStatus.value;
  if (status === 'CONNECTED') return 'Level 4 (Secure Mesh)';
  if (status === 'READY') return 'Level 3 (Verified)';
  return 'Level 2 (Planetary)';
});

const entityMenuEnabled = computed(() => entityAccessState.value.menuUnlocked);

const handshakeSteps = computed(() => [
  { id: 'Thread 1', title: 'Local Discovery Beacon', detail: 'WHO_IS_ACTIVE · Earth mesh scan', complete: true },
  { id: 'Thread 2', title: 'Peer Acknowledgment', detail: 'I_AM_HERE · encrypted identity validation', complete: peerStatus.value !== 'PENDING' },
  { id: 'Thread 3', title: 'Cryptographic Authentication', detail: 'V · R² trust exchange and session key', complete: peerStatus.value === 'READY' || peerStatus.value === 'CONNECTED' },
  { id: 'Thread 4', title: 'Secure Channel Established', detail: '16-thread direct mesh channel active', complete: peerStatus.value === 'CONNECTED' },
]);

const trackSpatialPressure = (event: MouseEvent) => {
  spatialCoords.x = Math.floor(event.clientX / 16);
  spatialCoords.y = Math.floor(event.clientY / 16);
};

const currentDateTime = new Date().toLocaleString();

onMounted(() => {
  if (!currentUser.value) return;
  unsubscribePeerConnections = subscribeToPeerConnections(currentUser.value.uid, (items) => {
    peerConnections.value = items;
  });
});

onUnmounted(() => {
  unsubscribePeerConnections?.();
});
</script>

<style scoped>
.ideal-viewport {
  height: 100vh;
  background: radial-gradient(circle, #111 0%, #000 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: 'Inter', sans-serif;
}
.ideal-header {
  padding: 1rem;
  border-bottom: 1px solid #222;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.thread-status span {
  width: 4px;
  height: 12px;
  background: #333;
  margin: 0 2px;
  display: inline-block;
}
.thread-status span.active { background: #ffd700; box-shadow: 0 0 5px #ffd700; }
.ideal-canvas {
  flex: 1;
  display: flex;
  padding: 2rem;
  gap: 2rem;
}
.spatial-layer { flex: 2; position: relative; }
.interaction-sidebar { flex: 1; display: flex; flex-direction: column; gap: 1.5rem; }
.protocol-panel {
  background: rgba(17, 17, 17, 0.92);
  border: 1px solid rgba(255, 215, 0, 0.45);
  border-radius: 18px;
  padding: 1rem 1rem 0.85rem;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.08);
}
.protocol-header {
  color: #ffd700;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  font-weight: 700;
  margin-bottom: 0.85rem;
}
.protocol-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
}
.protocol-summary div {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  padding: 0.55rem 0.65rem;
}
.protocol-summary span {
  display: block;
  color: #888;
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 0.2rem;
}
.protocol-summary strong {
  color: #fff;
  font-size: 0.83rem;
}
.access-denied {
  background: rgba(127, 29, 29, 0.45);
  border: 1px solid rgba(248, 113, 113, 0.38);
  color: #fecaca;
  border-radius: 12px;
  padding: 0.85rem 0.9rem;
  font-size: 0.76rem;
  letter-spacing: 0.04em;
  line-height: 1.5;
}
.thread-list {
  margin-top: 0.9rem;
  display: grid;
  gap: 0.6rem;
}
.thread-item {
  display: flex;
  gap: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px;
  padding: 0.65rem 0.7rem;
  background: rgba(255, 255, 255, 0.015);
}
.thread-item.complete {
  border-color: rgba(255, 215, 0, 0.5);
  background: rgba(255, 215, 0, 0.04);
}
.thread-label {
  min-width: 62px;
  color: #ffd700;
  font-weight: 700;
  letter-spacing: 0.08em;
  font-size: 0.7rem;
  margin-top: 0.1rem;
}
.thread-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: #fff;
}
.thread-detail {
  font-size: 0.72rem;
  color: #b7b7b7;
  margin-top: 0.12rem;
}
.ideal-footer {
  padding: 1rem;
  border-top: 1px solid #222;
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: #888;
}
</style>