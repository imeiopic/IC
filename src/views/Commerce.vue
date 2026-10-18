<template>
  <CContainer fluid class="commerce-substrate p-4 bg-black min-vh-100 font-mono text-white">
    <div class="state-briefing">
      <div class="state-header">
        <div>
          <div class="tiny text-zinc-500 uppercase tracking-widest mb-2">IOPIC STATE 1001</div>
          <h1 class="state-name mb-0">COMMERCE // GOLD</h1>
        </div>
        <div class="state-badges">
          <span class="state-badge">BIN 1001</span>
          <span class="state-badge accent">DEC 9</span>
        </div>
      </div>

      <div class="state-grid mt-4">
        <section class="state-card core">
          <div class="label">CORE CHARACTERISTICS</div>
          <ul>
            <li><strong>Binary Signature:</strong> 1001 in the 4-bit relative reality grid.</li>
            <li><strong>Visual Encoding:</strong> Gold spectrum with a currency-and-wallet symbol.</li>
            <li><strong>System Role:</strong> Value-exchange abstraction layer for verifiable transactions.</li>
          </ul>
        </section>

        <section class="state-card role">
          <div class="label">SYSTEM FUNCTION</div>
          <p>
            Commerce translates raw digital connectivity into structured economic activity, ensuring
            transactional integrity across decentralized sovereign nodes.
          </p>
        </section>
      </div>

      <div class="bridge-row mt-4">
        <article class="bridge-card">
          <div class="bridge-index">1000</div>
          <h3>Order Taker</h3>
          <p>Receives intent and initiates the demand signal.</p>
        </article>
        <article class="bridge-arrow">→</article>
        <article class="bridge-card gold">
          <div class="bridge-index">1001</div>
          <h3>Commerce</h3>
          <p>Grounds value exchange and validates the transactional layer.</p>
        </article>
        <article class="bridge-arrow">→</article>
        <article class="bridge-card">
          <div class="bridge-index">1010</div>
          <h3>Seller</h3>
          <p>Transfers goods or services upon successful settlement.</p>
        </article>
      </div>
    </div>

    <div class="equity-display text-end mt-5">
      <div class="tiny text-zinc-500 mb-1">TOTAL_MESH_EQUITY</div>
      <div class="h2 text-warning font-black m-0">
        {{ loadingBalance ? '...' : userBalance.toLocaleString() }} IO$
      </div>
    </div>

    <div class="transit-log-substrate mt-5">
      <h5 class="text-zinc-500 tiny uppercase mb-3 px-2">Recent_Ledger_Artifacts</h5>
      <div class="p-4 bg-zinc-950 border border-zinc-800 rounded-4">
        <div v-if="loadingTx" class="text-center py-4 italic">SYNCING_LEDGER...</div>
        <div v-else-if="recentTransactions.length === 0" class="text-center py-4 opacity-25 italic">
          NO_RECENT_TRANSITS_SIGHTED
        </div>

        <div v-for="tx in recentTransactions" :key="tx.id" class="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom border-zinc-900">
          <div class="d-flex align-items-center gap-3">
            <div :class="tx.buyerID === userId ? 'text-danger' : 'text-warning'">
              <i :class="tx.buyerID === userId ? 'bi bi-arrow-down-left-circle' : 'bi bi-arrow-up-right-circle'"></i>
            </div>
            <div>
              <div class="small font-black">{{ tx.itemID || 'UNKNOWN_ITEM' }}</div>
              <div class="tiny text-zinc-600 font-mono">{{ formatDate(tx.timestamp) }}</div>
            </div>
          </div>
          <div class="font-black" :class="tx.buyerID === userId ? 'text-white' : 'text-warning'">
            {{ tx.buyerID === userId ? '-' : '+' }}{{ tx.amount?.toLocaleString() || 0 }} IO$
          </div>
        </div>
      </div>
    </div>
  </CContainer>
</template>

<script setup lang="ts">
import { auth, db } from '@/firebase';
import { doc, onSnapshot, query, collection, where, orderBy, limit, Unsubscribe } from 'firebase/firestore';
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';

interface Transaction {
  id: string;
  itemID: string;
  timestamp: any;
  buyerID: string;
  amount: number;
}

const router = useRouter();
const userBalance = ref(0);
const loadingBalance = ref(true);
const loadingTx = ref(true);
const userId = auth.currentUser?.uid;
const recentTransactions = ref<Transaction[]>([]);

let unsubBalance: Unsubscribe;
let unsubTx: Unsubscribe;

const initCommerceStream = () => {
  if (!userId) return;

  unsubBalance = onSnapshot(doc(db, 'users', userId), (snap) => {
    if (snap.exists()) {
      userBalance.value = snap.data().iowb?.balance || 0;
    }
    loadingBalance.value = false;
  });

  const txQuery = query(
    collection(db, 'transactions'),
    where('participants', 'array-contains', userId),
    orderBy('timestamp', 'desc'),
    limit(5)
  );

  unsubTx = onSnapshot(txQuery, (snap) => {
    recentTransactions.value = snap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data()
    } as Transaction));
    loadingTx.value = false;
  });
};

onMounted(initCommerceStream);

onUnmounted(() => {
  if (unsubBalance) unsubBalance();
  if (unsubTx) unsubTx();
});

const transitTo = (path: string) => router.push({ name: path });
const formatDate = (ts: any) => ts?.toDate ? ts.toDate().toLocaleDateString() : 'SYNCING...';
</script>

<style scoped>
.commerce-substrate {
  background:
    radial-gradient(circle at top, rgba(255, 215, 0, 0.14), transparent 35%),
    #000;
}
.state-briefing {
  border: 1px solid rgba(255, 215, 0, 0.45);
  background: rgba(18, 18, 18, 0.9);
  border-radius: 1.5rem;
  padding: 1.5rem;
  box-shadow: 0 0 30px rgba(255, 215, 0, 0.08);
}
.state-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
}
.state-name {
  font-weight: 900;
  font-size: clamp(2rem, 4vw, 3.2rem);
  letter-spacing: 0.08em;
  color: #ffd700;
  text-shadow: 0 0 18px rgba(255, 215, 0, 0.5);
}
.state-badges {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.state-badge {
  border: 1px solid rgba(255, 215, 0, 0.5);
  background: rgba(255, 215, 0, 0.08);
  color: #f5d76b;
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
}
.state-badge.accent {
  background: rgba(255, 255, 255, 0.04);
}
.state-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}
.state-card {
  border: 1px solid rgba(255, 215, 0, 0.25);
  background: rgba(255, 255, 255, 0.02);
  border-radius: 1rem;
  padding: 1.25rem;
}
.state-card .label {
  color: #f5d76b;
  letter-spacing: 0.18em;
  font-size: 0.68rem;
  margin-bottom: 0.8rem;
}
.state-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.7rem;
  color: #d4d4d4;
  line-height: 1.6;
}
.state-card p {
  margin: 0;
  color: #d4d4d4;
  line-height: 1.7;
}
.bridge-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr;
  gap: 1rem;
  align-items: stretch;
}
.bridge-card {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.02);
  border-radius: 1rem;
  padding: 1rem;
}
.bridge-card.gold {
  border-color: rgba(255, 215, 0, 0.6);
  background: rgba(255, 215, 0, 0.06);
}
.bridge-index {
  color: #ffd700;
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  margin-bottom: 0.5rem;
}
.bridge-card h3 {
  margin: 0 0 0.5rem;
  font-size: 1.1rem;
  color: #fff;
}
.bridge-card p {
  margin: 0;
  color: #d4d4d4;
  line-height: 1.5;
  font-size: 0.9rem;
}
.bridge-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: #f5d76b;
}
.text-glow { text-shadow: 0 0 15px rgba(255, 215, 0, 0.35); }
.menu-card {
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.menu-card:hover {
  transform: translateY(-10px);
  background-color: #050505 !important;
}
.shadow-glow { box-shadow: 0 0 30px rgba(255, 215, 0, 0.1) !important; }
.shadow-success { box-shadow: 0 0 30px rgba(40, 167, 69, 0.1) !important; }
.shadow-warning { box-shadow: 0 0 30px rgba(255, 193, 7, 0.1) !important; }
.bg-zinc-950 { background-color: #050505; }
.last-child-border-0:last-child { border-bottom: 0 !important; }
.tiny { font-size: 0.65rem; }
.font-black { font-weight: 900; }
.italic { font-style: italic; }

@media (max-width: 720px) {
  .state-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .bridge-row {
    grid-template-columns: 1fr;
  }

  .bridge-arrow {
    transform: rotate(90deg);
  }
}
</style>
