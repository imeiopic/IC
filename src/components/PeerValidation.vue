<template>
  <div class="peer-validation-modal">
    <header class="validation-header">
      <h2 class="text-glow">PEER VALIDATION TERMINAL</h2>
      <p class="status">{{ pendingNode.id ? 'SIGHTING ACTIVE: ' + peerIdentityLabel : 'SIGHTING PENDING' }}</p>
      <div v-if="pendingNode.coords && typeof pendingNode.coords === 'object'">
        <span class="coords-label"
          >Coordinates: [{{ pendingNode.coords.lat?.toFixed(4) }},
          {{ pendingNode.coords.lng?.toFixed(4) }}]</span
        >
      </div>
    </header>

    <div class="handshake-view">
      <div class="peer-stream">
        <video ref="peerVideo" autoplay class="video-feed"></video>
        <div class="overlay-label">INCOMING_NODE</div>
      </div>
      <div class="local-stream">
        <video ref="localVideo" autoplay muted class="video-feed"></video>
        <div class="overlay-label">VALIDATOR (YOU)</div>
      </div>
    </div>

    <section class="handshake-protocol">
      <div class="protocol-header-row">
        <span class="protocol-kicker">P2P Handshake Protocol</span>
        <span class="protocol-status">{{ protocolStatus }}</span>
      </div>

      <div class="protocol-meta-grid">
        <div>
          <span>Current Frame</span>
          <strong>{{ currentFrameLabel }}</strong>
        </div>
        <div>
          <span>Local Origin</span>
          <strong>{{ localOriginLabel }}</strong>
        </div>
        <div>
          <span>My Identity</span>
          <strong>{{ currentIdentityLabel }}</strong>
        </div>
        <div>
          <span>Peer Identity</span>
          <strong>{{ peerIdentityLabel }}</strong>
        </div>
      </div>

      <div class="protocol-threads">
        <div v-for="thread in handshakeThreads" :key="thread.id" class="protocol-thread">
          <div class="thread-name">{{ thread.id }}</div>
          <div>
            <div class="thread-title">{{ thread.title }}</div>
            <div class="thread-copy">{{ thread.copy }}</div>
          </div>
        </div>
      </div>
    </section>

    <section class="logic-verification">
      <div class="check-item" v-for="check in validationChecks" :key="check.id">
        <input
          type="checkbox"
          v-model="check.verified"
          :id="'check-' + check.id"
        />
        <label :for="'check-' + check.id">{{ check.label }}</label>
      </div>
    </section>

    <footer class="validation-footer">
      <button @click="rejectFriction" class="reject-btn">
        REPORT FRICTION
      </button>
      <button
        @click="confirmSymmetry"
        :disabled="!allChecksPassed"
        class="confirm-btn"
      >
        GRANT SYMMETRY PULSE
      </button>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import {
  getFirestore,
  doc,
  onSnapshot,
} from "firebase/firestore";
import { getApp } from "firebase/app";
import { useRoute } from "vue-router";
import { auth } from '@/firebase';

const db = getFirestore(getApp());
const route = useRoute();
const pendingNode = ref({ id: "", coords: "", displayName: "" });
const currentUser = computed(() => auth.currentUser);
const currentIdentityLabel = computed(() => currentUser.value?.displayName || currentUser.value?.uid || 'Human Sovereign');
const peerIdentityLabel = computed(() => pendingNode.value.displayName || (pendingNode.value.id ? `NODE_${pendingNode.value.id.slice(0, 8)}` : 'Awaiting peer'));

// On mount, get node from query param
onMounted(() => {
  const nodeId = route.query.node;
  if (nodeId) {
    pendingNode.value.id = nodeId;
    // Optionally fetch more node info from Firestore
    onSnapshot(doc(db, "peers", nodeId), (snap) => {
      if (snap.exists()) {
        pendingNode.value = { ...pendingNode.value, ...snap.data() };
      }
    });
  }
});

const validationChecks = ref([
  { id: 1, label: "Biological Human Verified (Sight/Sound)", verified: false },
  { id: 2, label: "Intent Alignment (Directives 1-5)", verified: false },
  { id: 3, label: "Coordinate Proximity Sync", verified: false },
]);

const handshakeThreads = computed(() => {
  const peerTag = pendingNode.value.id ? `Node ${pendingNode.value.id}` : 'Awaiting peer';
  const peerLabel = peerIdentityLabel.value;

  return [
    { id: "Thread 1", title: "Local Discovery Beacon", copy: `${peerTag} broadcasts WHO_IS_ACTIVE across the local Earth mesh.` },
    { id: "Thread 2", title: "Peer Acknowledgment", copy: `${peerLabel} validates the same Earth frame and returns I_AM_HERE.` },
    { id: "Thread 3", title: "Cryptographic Authentication", copy: pendingNode.value.id ? `Asymmetric key exchange completes for ${peerLabel} while V and R² remain grounded.` : 'Awaiting peer cryptographic handshake.' },
    { id: "Thread 4", title: "Secure Channel Established", copy: pendingNode.value.id ? `A direct 16-thread mesh link is live with ${peerLabel}.` : 'No secure channel established yet.' },
  ];
});

const allChecksPassed = computed(() => {
  return validationChecks.value.every((c) => c.verified);
});

const protocolStatus = computed(() => {
  if (allChecksPassed.value) return 'Handshake Complete';
  if (pendingNode.value.id) return 'Awaiting Validation';
  return 'Awaiting Peer Sighted';
});

const currentFrameLabel = computed(() => {
  if (allChecksPassed.value) return 'Level 4 (Secure Mesh)';
  return pendingNode.value.id ? 'Level 3 (Verified)' : 'Level 2 (Planetary Frame)';
});

const localOriginLabel = computed(() => {
  const uid = currentUser.value?.uid || '0000';
  return `Earth (${uid.slice(0, 4).toUpperCase()})`;
});

const localVideo = ref(null);
const peerVideo = ref(null);

// --- WebRTC Video Handshake Logic ---

// --- WebRTC Video Handshake Logic (Firestore Signaling) ---
let rtcConnection = null;
// ...existing code...

// --- Symmetry Unlock Logic (Cloud Function) ---
async function confirmSymmetry() {
  // Call backend function to unlock node
  try {
    const res = await fetch("/api/unlock-symmetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nodeId: pendingNode.value.id }),
    });
    if (res.ok) {
      alert(`Node ${pendingNode.value.id} has been Grounded.`);
    } else {
      alert("Symmetry unlock failed.");
    }
  } catch (e) {
    alert("Symmetry unlock error: " + e);
  }
}

function rejectFriction() {
  alert("Friction Reported. Node remains in Logic Limbo.");
}
</script>

<style scoped>
/* ...existing styles from your snippet... */
.peer-validation-modal {
  background: #050505;
  color: #00ff41;
  padding: 2rem;
  border: 2px solid #00ff41;
  font-family: "Space Mono", monospace;
  max-width: 800px;
}
.handshake-view {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin: 2rem 0;
}
.video-feed {
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #000;
  border: 1px solid #333;
}
.overlay-label {
  font-size: 0.7rem;
  background: rgba(0, 255, 65, 0.2);
  padding: 4px;
  text-align: center;
}
.handshake-protocol {
  background: rgba(17, 17, 17, 0.9);
  border: 1px solid rgba(0, 255, 65, 0.35);
  padding: 1.25rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
}
.protocol-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}
.protocol-kicker {
  color: #00ff41;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 0.72rem;
}
.protocol-status {
  color: #d7ffd9;
  font-size: 0.72rem;
  background: rgba(0, 255, 65, 0.12);
  border: 1px solid rgba(0, 255, 65, 0.5);
  border-radius: 999px;
  padding: 0.3rem 0.8rem;
}
.protocol-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}
.protocol-meta-grid div {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  padding: 0.6rem 0.7rem;
}
.protocol-meta-grid span {
  display: block;
  font-size: 0.65rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #8d8d8d;
  margin-bottom: 0.2rem;
}
.protocol-meta-grid strong {
  display: block;
  font-size: 0.82rem;
  color: #eefef0;
}
.protocol-threads {
  display: grid;
  gap: 0.7rem;
  margin-top: 1rem;
}
.protocol-thread {
  display: flex;
  gap: 0.8rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid rgba(0, 255, 65, 0.25);
  border-radius: 10px;
  background: rgba(0, 255, 65, 0.04);
}
.thread-name {
  min-width: 72px;
  color: #00ff41;
  font-weight: 700;
  letter-spacing: 0.08em;
  font-size: 0.7rem;
  padding-top: 0.2rem;
}
.thread-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: #f3f7f4;
}
.thread-copy {
  color: #b8d0bd;
  font-size: 0.72rem;
  margin-top: 0.15rem;
  line-height: 1.5;
}
.logic-verification {
  background: #111;
  padding: 1.5rem;
  border-radius: 4px;
  margin-bottom: 2rem;
}
.check-item {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}
.confirm-btn {
  background: #00ff41;
  color: #000;
  border: none;
  padding: 1rem 2rem;
  font-weight: bold;
  cursor: pointer;
}
.confirm-btn:disabled {
  background: #1a1a1a;
  color: #444;
}
.reject-btn {
  background: transparent;
  color: #ff0041;
  border: 1px solid #ff0041;
  padding: 1rem;
  margin-right: 15px;
  cursor: pointer;
}
</style>
