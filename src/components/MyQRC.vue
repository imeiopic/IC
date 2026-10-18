<template>
  <div class="qrc-handshake-shell">
    <div class="topbar">
      <div>
        <div class="eyebrow">IOPIC // HANDSHAKE</div>
        <h1>01_BROADCAST_IDENTITY</h1>
      </div>
      <button class="ghost-btn" @click="router.push('/peer-scan')">SCAN PEER</button>
    </div>

    <div class="qr-panel">
      <div class="qr-wrap">
        <qrcode-vue :value="handshakeUrl" :size="260" level="H" render-as="svg" foreground="#06121d" />
      </div>

      <div class="info-box">
        <div class="label">NODE_ID</div>
        <div class="value mono">{{ currentNodeId }}</div>
        <div class="meta">{{ handshakeUrl }}</div>
      </div>
    </div>

    <div class="ledger-panel">
      <div class="ledger-head">
        <span>REWARD_LEDGER_STREAM</span>
        <span class="status-pill">{{ activeHandshakeState }}</span>
      </div>

      <div class="ledger-list" v-if="referrals.length">
        <div v-for="ref in referrals" :key="ref.id" class="ledger-row">
          <span>NODE_{{ ref.nodeShort }}</span>
          <strong>+{{ ref.amount.toFixed(2) }} IO</strong>
        </div>
      </div>
      <div v-else class="empty-state">AWAITING PEER HANDSHAKE...</div>

      <div class="ledger-total">
        <span>TOTAL_ACCRUED</span>
        <strong>{{ totalAccrued.toFixed(2) }} IO</strong>
      </div>
    </div>

    <div class="actions">
      <button class="primary-btn" @click="copyLink">{{ copied ? 'LINK_LOCKED' : 'COPY_TRANSIT_URL' }}</button>
      <button class="secondary-btn" @click="router.push('/')">RETURN_HOME</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import QrcodeVue from 'qrcode.vue';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '@/firebase';
import { buildPeerHandshakeUrl, subscribeToPeerConnections } from '@/utils/peerConnections';

const router = useRouter();
const copied = ref(false);
const referrals = ref<any[]>([]);
const peerConnections = ref<any[]>([]);
let unsubscribePeerConnections: (() => void) | null = null;

const currentUser = computed(() => auth.currentUser);
const currentNodeId = computed(() => currentUser.value?.uid || 'AWAITING_SIGHTING');
const handshakeUrl = computed(() => {
  if (!currentUser.value) return `${window.location.origin}/peer-scan`;
  return buildPeerHandshakeUrl(currentUser.value.uid);
});

const totalAccrued = computed(() => referrals.value.reduce((sum, item) => sum + (Number(item.amount) || 0), 0));
const activeHandshakeState = computed(() => {
  if (!peerConnections.value.length) return 'PENDING';
  const latest = [...peerConnections.value].sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0))[0];
  return latest?.status || 'PENDING';
});

onMounted(() => {
  if (!currentUser.value) return;

  const q = query(collection(db, 'referral_rewards'), where('informerID', '==', currentUser.value.uid));
  onSnapshot(q, (snapshot) => {
    referrals.value = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        nodeShort: String(data.entityID || '').slice(0, 8),
        amount: Number(data.amount || 0),
      };
    });
  });

  unsubscribePeerConnections = subscribeToPeerConnections(currentUser.value.uid, (items) => {
    peerConnections.value = items;
  });
});

onUnmounted(() => {
  unsubscribePeerConnections?.();
});

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(handshakeUrl.value);
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
  } catch (error) {
    console.error('HANDSHAKE_COPY_FAILED', error);
  }
};
</script>

<style scoped>
.qrc-handshake-shell {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(13, 32, 47, 0.7), rgba(2, 6, 12, 1) 60%);
  color: #ebf8ff;
  padding: 40px 24px 80px;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}
.topbar {
  max-width: 960px;
  margin: 0 auto 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.eyebrow {
  color: #7dd3fc;
  letter-spacing: 0.16em;
  font-size: 0.72rem;
  opacity: 0.9;
}
h1 {
  margin: 8px 0 0;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.ghost-btn,
.primary-btn,
.secondary-btn {
  border: 1px solid rgba(125, 211, 252, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #ecfeff;
  padding: 0.8rem 1.1rem;
  border-radius: 999px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}
.primary-btn {
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #03131c;
  border-color: transparent;
}
.secondary-btn {
  border-color: rgba(148, 163, 184, 0.5);
}
.ghost-btn:hover,
.primary-btn:hover,
.secondary-btn:hover {
  transform: translateY(-1px);
}
.qr-panel {
  max-width: 960px;
  margin: 0 auto;
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 26px;
  display: grid;
  grid-template-columns: minmax(0, 260px) minmax(0, 1fr);
  gap: 24px;
  padding: 26px;
  box-shadow: 0 0 30px rgba(34, 211, 238, 0.08);
}
.qr-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(255,255,255,0.96), rgba(191, 219, 254, 0.9));
}
.info-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
}
.label {
  color: #67e8f9;
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.value {
  font-size: clamp(1rem, 2vw, 1.5rem);
  color: white;
  word-break: break-all;
}
.meta {
  color: #9fbad0;
  line-height: 1.5;
  word-break: break-all;
}
.mono { font-family: 'SFMono-Regular', 'Consolas', monospace; }
.ledger-panel {
  max-width: 960px;
  margin: 26px auto 0;
  padding: 18px 20px;
  border-radius: 18px;
  background: rgba(5, 12, 18, 0.85);
  border: 1px solid rgba(34, 197, 94, 0.22);
}
.ledger-head,
.ledger-row,
.ledger-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.ledger-row,
.ledger-total {
  border-top: 1px solid rgba(148, 163, 184, 0.15);
  padding-top: 10px;
  margin-top: 10px;
}
.ledger-head {
  color: #86efac;
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.status-pill {
  display: inline-flex;
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.18);
  color: #bbf7d0;
  border: 1px solid rgba(34, 197, 94, 0.4);
}
.empty-state {
  padding: 12px 0 0;
  color: #93c5fd;
  opacity: 0.9;
}
.actions {
  max-width: 960px;
  margin: 26px auto 0;
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}
</style>
