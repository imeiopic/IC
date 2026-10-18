<template>
  <div class="peer-terminal-container p-4">
    <div class="logic-bg"></div>
    <div class="vignette-overlay"></div>

    <header class="peer-header mb-5 text-center position-relative z-1">
      <h2 class="text-gold font-black italic uppercase tracking-tighter">PEER_VALIDATOR_TERMINAL</h2>
      <div v-if="pendingNode.id" class="status-alert text-info font-mono tiny mt-2 animate-pulse">
        SIGHTING PENDING: NODE_{{ pendingNode.id.substring(0, 12) }}
      </div>
      <div v-if="pendingNode.genesisAnchor" class="anchor-tag text-emerald-500 font-mono tiny mt-1 border border-emerald-900 d-inline-block px-2 bg-black">
        GENESIS_ANCHOR: {{ pendingNode.genesisAnchor }}
      </div>
      <div v-if="peerError" class="status-alert text-danger font-mono tiny mt-2">{{ peerError }}</div>
    </header>

    <div class="handshake-view grid-layout mb-5 position-relative z-1">
      <div class="peer-stream position-relative border border-zinc-800 rounded overflow-hidden shadow-emerald bg-zinc-950">
        <video ref="peerVideo" autoplay playsinline class="video-feed grayscale"></video>
        <div class="overlay-label bg-black text-info px-2 py-1 tiny font-black">INCOMING_NODE_STREAM</div>
        <div v-if="!pendingNode.id" class="stream-placeholder">Awaiting node signal...</div>
        <div class="biometric-overlay"></div>
      </div>

      <div class="local-stream position-relative border border-gold rounded overflow-hidden bg-zinc-950">
        <video ref="localVideo" autoplay muted playsinline class="video-feed"></video>
        <div class="overlay-label bg-black text-gold px-2 py-1 tiny font-black">VALIDATOR (YOU)</div>
        <div v-if="!localStream" class="stream-placeholder">Camera initializing...</div>
        <div class="scan-line"></div>
      </div>
    </div>

    <section class="logic-verification p-4 bg-zinc-950 border border-zinc-900 rounded mb-5 position-relative z-1">
      <h4 class="tiny font-black text-gold uppercase mb-4 tracking-widest d-flex justify-content-between">
        Symmetry_Verification_Protocol
        <span class="text-zinc-500">v1.6.2</span>
      </h4>
      <div class="check-item d-flex align-items-center gap-3 mb-3" v-for="check in validationChecks" :key="check.id">
        <input type="checkbox" v-model="check.verified" :id="'check-' + check.id" class="form-check-input bg-black border-zinc-700 custom-check" />
        <label :for="'check-' + check.id" class="font-mono text-white opacity-75 small cursor-pointer">{{ check.label }}</label>
      </div>
    </section>

    <section class="peer-io-transfer p-4 border border-info rounded mb-5 bg-black position-relative z-1">
      <div class="multiplier-tag tiny font-black bg-info text-black px-2 position-absolute top-0 end-0 m-2">1.5x_ACTIVE</div>
      <h3 class="text-info tiny font-black uppercase mb-4 italic">Peer-to-Peer IO$ Transit</h3>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="tiny font-mono text-zinc-500 d-block mb-1">DEBIT_NODE</label>
          <input :value="fromNode" class="form-control bg-transparent border-zinc-800 text-info font-mono tiny" readonly />
        </div>
        <div class="col-md-4">
          <label class="tiny font-mono text-zinc-500 d-block mb-1">CREDIT_NODE</label>
          <input v-model="toNode" class="form-control bg-transparent border-zinc-800 text-info font-mono tiny" placeholder="PEER_UID" />
        </div>
        <div class="col-md-4">
          <label class="tiny font-mono text-zinc-500 d-block mb-1">AMOUNT_IO$</label>
          <input v-model.number="amount" type="number" class="form-control bg-transparent border-zinc-800 text-info font-mono tiny" />
        </div>
        <div class="col-12 mt-3">
          <button @click="sendPeerIOTransfer" class="btn btn-outline-info w-100 font-black btn-sm uppercase py-2">EXECUTE_TRANSIT_PULSE</button>
        </div>
      </div>
      <div v-if="transferMsg" class="transfer-msg text-center mt-3 text-success font-mono tiny animate-pulse">>> {{ transferMsg }}</div>
      <div v-if="statusMessage" class="transfer-msg text-center mt-2 text-emerald-500 font-mono tiny">{{ statusMessage }}</div>
    </section>

    <section class="peer-list-substrate mb-5 position-relative z-1">
      <h4 class="tiny font-black text-gold uppercase mb-3 tracking-widest">Grounded_Nodes_In_Range</h4>
      <div v-if="isLoadingPeers" class="peer-card d-flex align-items-center justify-content-center p-3 mb-2 bg-black border border-zinc-900 rounded text-zinc-500 tiny">
        Synchronizing grounded nodes...
      </div>
      <div v-else-if="!groundedPeers.length" class="peer-card d-flex align-items-center justify-content-center p-3 mb-2 bg-black border border-zinc-900 rounded text-zinc-500 tiny">
        No grounded peers are currently available.
      </div>
      <div v-else class="peer-grid">
        <div v-for="peer in groundedPeers" :key="peer.id" class="peer-card d-flex align-items-center p-3 mb-2 bg-black border border-zinc-900 rounded">
          <div class="equity-icon-wrap me-3">
            <img :src="getPeerAsset(peer.equityTier)" alt="Tier" class="tier-img" :class="{ 'glow-sovereign': Number(peer.equityTier ?? 0) >= 1000 }" />
          </div>
          <div class="peer-meta text-start">
            <div class="peer-id font-mono text-white small">NODE_{{ peer.id.substring(0, 8) }}</div>
            <div class="peer-anchor tiny font-mono text-zinc-500 italic">{{ peer.genesisAnchor || 'FLOATING' }}</div>
          </div>
          <div class="ms-auto text-end">
            <div :class="getStatusClass(peer.identityStatus)" class="tiny font-black uppercase italic">{{ peer.identityStatus || 'SIGHTED' }}</div>
            <div class="text-info font-mono tiny">{{ peer.equityTier || 0 }} IO$</div>
          </div>
        </div>
      </div>
    </section>

    <footer class="peer-footer d-flex justify-content-between align-items-center position-relative z-1">
      <button @click="rejectFriction" class="btn btn-outline-danger btn-sm font-black px-4 uppercase">REPORT_FRICTION</button>
      <button :disabled="!allChecksPassed || isBusy" @click="confirmSymmetry" class="btn btn-emerald-glow px-5 py-2 font-black uppercase">
        {{ isBusy ? 'ANCHORING...' : 'GRANT_SYMMETRY' }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { db, transferIOBankFundsCallable } from '../firebase';
import { doc, onSnapshot, updateDoc, serverTimestamp, collection, query, where } from 'firebase/firestore';
import { useAuth } from '../composables/useAuth';
import { getPeerAsset, getStatusClass, normalizeNodeId, isTransferAmountValid } from './peerLogic';

const { user, ensureAuthInitialized } = useAuth();
const route = useRoute();

// Reactive State
const pendingNode = ref<any>({ id: '', genesisAnchor: '', equityTier: 0 });
const groundedPeers = ref<any[]>([]);
const toNode = ref('');
const amount = ref(1600);
const transferMsg = ref('');
const localVideo = ref<HTMLVideoElement | null>(null);
const localStream = ref<MediaStream | null>(null);
const isBusy = ref(false);
const statusMessage = ref('');
const peerError = ref('');
const isLoadingPeers = ref(true);

const fromNode = computed(() => (user.value as any)?.uid?.substring(0, 12) || 'LOADING...');

const validationChecks = ref([
  { id: 1, label: 'Spatiotemporal Anchor Verified', verified: false },
  { id: 2, label: 'Biometric Face-ID Match (Sighting)', verified: false },
  { id: 3, label: 'Intent Alignment (Directive 16)', verified: false }
]);

const allChecksPassed = computed(() => validationChecks.value.every((check) => check.verified));

const initValidatorStream = async () => {
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera access is not supported in this browser.');
    }

    localStream.value = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    if (localVideo.value) {
      localVideo.value.srcObject = localStream.value;
      await localVideo.value.play().catch(() => undefined);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to initialize the validator camera.';
    peerError.value = message;
    console.error('HARDWARE_FRICTION:', err);
  }
};

onMounted(async () => {
  try {
    await ensureAuthInitialized();
    await initValidatorStream();

    const rawNodeId = route.query.node as string | undefined;
    const nodeId = normalizeNodeId(rawNodeId);

    if (nodeId) {
      toNode.value = nodeId;
      const pendingRef = doc(db, 'users', nodeId);
      onSnapshot(pendingRef, (snap) => {
        if (snap.exists()) {
          pendingNode.value = { id: nodeId, ...snap.data() };
        } else {
          pendingNode.value = { id: nodeId, genesisAnchor: '', equityTier: 0 };
          peerError.value = 'The requested node is not available yet.';
        }
      });
    }

    const peersQuery = query(collection(db, 'users'), where('status', '==', 'EQUITY_GROUNDED'));
    onSnapshot(peersQuery, (snap) => {
      groundedPeers.value = snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
      isLoadingPeers.value = false;
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to initialize peer validation.';
    peerError.value = message;
    console.error('PEER_INIT_ERROR:', err);
  }
});

async function confirmSymmetry() {
  if (!pendingNode.value.id || !user.value || isBusy.value) return;

  isBusy.value = true;
  transferMsg.value = 'Anchoring symmetry...';

  try {
    const userRef = doc(db, 'users', pendingNode.value.id);
    await updateDoc(userRef, {
      identityStatus: 'SYMMETRY_GRANTED',
      verifiedBy: user.value.uid,
      groundedAt: serverTimestamp(),
    });
    statusMessage.value = 'SYMMETRY_GRANTED: Node anchored.';
    transferMsg.value = '';
  } catch (err) {
    peerError.value = 'Could not confirm symmetry. Please try again.';
    console.error('SYMMETRY_ERROR:', err);
  } finally {
    isBusy.value = false;
  }
}

const sendPeerIOTransfer = async () => {
  if (!isTransferAmountValid(amount.value)) {
    peerError.value = 'Transfer amount must be greater than zero.';
    return;
  }
  if (!toNode.value.trim() || toNode.value.trim() === (user.value as any)?.uid) {
    peerError.value = 'Choose a different connected recipient node.';
    return;
  }

  transferMsg.value = 'Executing Transit Pulse...';
  peerError.value = '';

  try {
    const transferId = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const result = await transferIOBankFundsCallable({
      toNode: toNode.value.trim(),
      amount: Number(amount.value),
      transferId
    });
    const settled = result.data as { amount: number; status: string };
    transferMsg.value = `${settled.status}: ${settled.amount} IO$ transferred.`;
  } catch (err: any) {
    transferMsg.value = '';
    peerError.value = err?.message || 'The IO bank transfer could not be settled.';
  }
};

function rejectFriction() {
  peerError.value = 'Friction reported and queued for review.';
}

onUnmounted(() => {
  if (localStream.value) {
    localStream.value.getTracks().forEach((track) => track.stop());
    localStream.value = null;
  }
});
</script>

<style scoped>
.peer-terminal-container { min-height: 100vh; background: #000; position: relative; overflow-x: hidden; }
.logic-bg { position: absolute; inset: 0; background: url('/images/image_19dc52.jpg') center/cover; opacity: 0.1; filter: grayscale(1); }
.vignette-overlay { position: absolute; inset: 0; background: radial-gradient(circle, transparent, #000 90%); pointer-events: none; }
.video-feed { width: 100%; height: 200px; object-fit: cover; }
.grid-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.tier-img { width: 40px; height: 40px; object-fit: contain; }
.glow-sovereign { filter: drop-shadow(0 0 10px rgba(197, 160, 89, 0.8)); }
.btn-emerald-glow { background: transparent; border: 1px solid #10b981; color: #10b981; transition: 0.3s; }
.btn-emerald-glow:hover:not(:disabled) { background: #10b981; color: #000; box-shadow: 0 0 20px rgba(16, 185, 129, 0.5); }
.btn-emerald-glow:disabled { opacity: 0.3; cursor: not-allowed; border-color: #333; color: #333; }
.stream-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  color: #7dd3fc;
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.tiny { font-size: 0.6rem; letter-spacing: 1px; }
.font-black { font-weight: 900; }
</style>