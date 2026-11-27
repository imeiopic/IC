<template>
  <section class="no-bank-shell">
    <div class="no-bank-panel">
      <header class="hero-panel">
        <p class="eyebrow">NO BANK SCENARIO</p>
        <h1>Financial inclusion without a legacy bank account.</h1>
        <p class="lede">
          For users and participants operating outside traditional banking systems, the
          iopic.world ecosystem and Virtual Real Earth (VRE) framework keeps every
          participant connected to the economic mesh through cryptographic identity,
          peer validation, and trust-based grounding. The grounding fee is a single
          $10 USD activation charge that secures your node on the mesh when no bank
          account is directly linked.
        </p>
      </header>

      <div class="sponsor-flow">
        <div class="qr-panel">
          <div class="qr-header">
            <span class="section-kicker">Grounding request</span>
            <h2>Scan this QR to pay the $10 fee from a grounded node bank</h2>
          </div>

          <div class="qr-wrap">
            <qrcode-vue :value="groundingRequestUrl" :size="250" level="H" render-as="svg" foreground="#06121d" />
          </div>

          <div class="request-meta">
            <div class="meta-row">
              <span>Target node</span>
              <strong>{{ targetNodeId }}</strong>
            </div>
            <div class="meta-row">
              <span>Grounding fee</span>
              <strong>$10 USD</strong>
            </div>
            <div class="meta-row">
              <span>Payment source</span>
              <strong>Grounded node bank</strong>
            </div>
          </div>
        </div>

        <div class="status-panel">
          <span class="section-kicker">Banked sponsor path</span>
          <h2>{{ paymentStatusLabel }}</h2>
          <p>
            A grounded node scans this QR, verifies the target node, and settles the grounding fee from their own linked bank account.
          </p>

          <div class="action-stack">
            <button type="button" class="primary-button" @click="copyRequestLink">
              {{ copied ? 'LINK COPIED' : 'COPY GROUNDING LINK' }}
            </button>
            <button type="button" class="secondary-button" @click="router?.push({ name: 'Grounding' })">
              RETURN TO GROUNDING
            </button>
          </div>

          <div class="payload-box" v-if="groundingRequestUrl">
            <span class="payload-label">Payment QR payload</span>
            <code>{{ groundingRequestUrl }}</code>
          </div>
        </div>
      </div>

      <div class="stats-grid">
        <article class="stat-card accent">
          <span class="stat-label">Settlement</span>
          <strong>Peer-to-peer</strong>
          <p>Value moves through the decentralized execution mesh instead of ACH rails.</p>
        </article>
        <article class="stat-card">
          <span class="stat-label">Identity</span>
          <strong>SSI anchored</strong>
          <p>Authentication is bound to a passkey and decentralized identifier, not a bank KYC profile.</p>
        </article>
        <article class="stat-card">
          <span class="stat-label">Liquidity</span>
          <strong>Bridge enabled</strong>
          <p>Alternative value rails, community hubs, and local cash-to-token gateways seed access.</p>
        </article>
      </div>

      <div class="content-grid">
        <article class="detail-card">
          <div class="section-heading">
            <span class="section-kicker">Core mechanics</span>
            <h2>How the no-bank path stays fully included</h2>
          </div>

          <ul class="feature-list">
            <li>
              <span class="feature-title">Cryptographic settlement</span>
              <span class="feature-copy">Transactions settle across the mesh through peer validation, bypassing merchants and clearing houses.</span>
            </li>
            <li>
              <span class="feature-title">Alternative value bridges</span>
              <span class="feature-copy">Distributed asset rails and regional cash-to-token gateways provide initial liquidity without fiat gates.</span>
            </li>
            <li>
              <span class="feature-title">Self-sovereign identity</span>
              <span class="feature-copy">No bank account freeze risk. No legacy maintenance fees. No gatekeeping through commercial KYC databases.</span>
            </li>
            <li>
              <span class="feature-title">Tokenized utility economy</span>
              <span class="feature-copy">Participation, contribution, and resource-sharing generate native digital credits inside the ecosystem.</span>
            </li>
          </ul>
        </article>

        <article class="detail-card accent-card">
          <div class="section-heading">
            <span class="section-kicker">PVSB</span>
            <h2>Peer-Vouched Sovereign Bridge</h2>
          </div>

          <div class="bridge-roles">
            <div class="role-block">
              <span class="role-tag">Target node</span>
              <p>Operates through SSI, passkeys, and native utility tokens without a traditional bank account.</p>
            </div>
            <div class="role-block">
              <span class="role-tag">Anchor node</span>
              <p>A banked participant acts as a trust guarantor within the 16-thread consensus mesh.</p>
            </div>
          </div>

          <ul class="mini-points">
            <li>Respect stake and vouching bond replace extractive grounding fees.</li>
            <li>Protocol-level fee exemption treats the flow as internal mesh liquidity.</li>
            <li>Anchor nodes earn governance and reputation yield instead of charging users.</li>
          </ul>
        </article>
      </div>

      <section class="workflow-panel">
        <div class="section-heading center">
          <span class="section-kicker">Workflow</span>
          <h2>Vouching and grounding, step by step</h2>
        </div>

        <div class="workflow-grid">
          <div v-for="(step, index) in workflow" :key="index" class="workflow-step">
            <span class="step-number">0{{ index + 1 }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.copy }}</p>
          </div>
        </div>
      </section>

      <div class="closing-banner">
        <div>
          <p class="eyebrow small">Respect protocol</p>
          <h2>Zero-fee inclusion through trust, reputation, and mesh validation.</h2>
        </div>
        <button type="button" class="primary-button" @click="router?.push({ name: 'Grounding' })">
          RETURN TO GROUNDING
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import QrcodeVue from 'qrcode.vue';
import { auth } from '@/firebase';
import { ValueMesh } from '@/services/ValueMesh';

const workflow = [
  {
    title: 'Trust handshake initiation',
    copy: 'The target node issues a cryptographic vouching request across the local mesh network and defines the required grounding volume.'
  },
  {
    title: 'Anchor evaluation & staking',
    copy: 'An eligible anchor node reviews the public audit trail and peer ratings, then signs a bond that locks proportional collateral.'
  },
  {
    title: 'Mesh validation',
    copy: 'The 16-thread execution layer confirms the cryptographic bond and establishes a secure zero-fee transaction channel between nodes.'
  },
  {
    title: 'Zero-fee execution',
    copy: 'The target node executes liquidity grounding or value transfer without legacy gateway fees or fiat intermediary tolls.'
  },
  {
    title: 'Bond release & reputation update',
    copy: 'When settlement completes, the bond unlocks, both nodes gain reputation, and the VRE ledger records success.'
  }
];

const router = useRouter();
const copied = ref(false);

const targetNodeId = computed(() => auth.currentUser?.uid || 'NO_BANK_NODE');
const groundingRequestUrl = computed(() => {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://iopic.world';

  return ValueMesh.buildNoBankGroundingRequestUrl({
    targetSUID: targetNodeId.value,
    amountUsd: 10,
    payerNodeSUID: 'grounded-sponsor-node',
    payerBankId: 'anchor-bank',
    payerBankName: 'Grounded Anchor Bank',
    mode: 'no-bank',
  }, baseUrl);
});

const paymentStatusLabel = computed(() => {
  return copied.value ? 'Link ready for a grounded sponsor' : 'Waiting for a grounded node to scan';
});

const copyRequestLink = async () => {
  try {
    await navigator.clipboard.writeText(groundingRequestUrl.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch (error) {
    console.error('NO_BANK_GROUNDING_LINK_COPY_FAILED', error);
  }
};
</script>

<style scoped>
.no-bank-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 25%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(15, 23, 42, 1));
  color: #e0f2fe;
  padding: 2rem 1rem;
}

.no-bank-panel {
  width: min(1080px, 100%);
  background: rgba(10, 15, 27, 0.9);
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 28px;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  box-shadow: 0 20px 40px rgba(2, 6, 23, 0.46);
}

.hero-panel {
  text-align: center;
  margin-bottom: 2rem;
}

.eyebrow {
  margin: 0 0 0.75rem;
  font-size: 0.72rem;
  letter-spacing: 0.32rem;
  font-weight: 800;
  color: #67e8f9;
  text-transform: uppercase;
}

.eyebrow.small {
  margin-bottom: 0.5rem;
}

h1 {
  margin: 0;
  font-size: clamp(2.3rem, 5vw, 4.1rem);
  line-height: 1.1;
  letter-spacing: -0.05em;
  font-weight: 900;
}

.lede {
  max-width: 56rem;
  margin: 1rem auto 0;
  color: rgba(224, 242, 254, 0.8);
  font-size: 1.04rem;
  line-height: 1.7;
}

.stats-grid,
.content-grid,
.workflow-grid {
  display: grid;
  gap: 1.25rem;
}

.stats-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 1.5rem;
}

.stat-card,
.detail-card,
.workflow-step {
  background: rgba(15, 23, 42, 0.84);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 20px;
  padding: 1.2rem 1.1rem;
}

.stat-card.accent,
.detail-card.accent-card {
  background: linear-gradient(180deg, rgba(8, 145, 178, 0.18), rgba(15, 23, 42, 0.78));
}

.stat-label,
.section-kicker,
.role-tag {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16rem;
  text-transform: uppercase;
  color: #67e8f9;
}

.stat-card strong {
  display: block;
  margin-top: 0.5rem;
  font-size: 1.2rem;
  color: #f8fafc;
}

.stat-card p,
.feature-copy,
.role-block p,
.workflow-step p,
.mini-points li {
  color: rgba(224, 242, 254, 0.76);
  line-height: 1.6;
  margin: 0.5rem 0 0;
}

.content-grid {
  grid-template-columns: 1.3fr 1fr;
  margin-bottom: 1.75rem;
}

.section-heading {
  margin-bottom: 1rem;
}

.section-heading.center {
  text-align: center;
}

.section-heading h2 {
  margin: 0.5rem 0 0;
  font-size: clamp(1.5rem, 2vw, 2.25rem);
  line-height: 1.2;
}

.feature-list,
.mini-points {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.9rem;
}

.feature-list li {
  display: grid;
  gap: 0.35rem;
  padding: 0.8rem 0.9rem;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.62);
  border: 1px solid rgba(148, 163, 184, 0.14);
}

.feature-title {
  font-weight: 700;
  color: #f8fafc;
}

.bridge-roles {
  display: grid;
  gap: 0.85rem;
}

.role-block {
  padding: 0.85rem 0.9rem;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.56);
  border: 1px solid rgba(148, 163, 184, 0.16);
}

.workflow-panel {
  margin-bottom: 1.5rem;
}

.workflow-grid {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.workflow-step {
  min-height: 220px;
}

.step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(103, 232, 249, 0.32);
  color: #67e8f9;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.workflow-step h3 {
  margin: 1rem 0 0;
  font-size: 1.1rem;
  color: #f8fafc;
}

.closing-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.2rem 1.4rem;
  border-radius: 20px;
  border: 1px solid rgba(103, 232, 249, 0.24);
  background: linear-gradient(90deg, rgba(14, 116, 144, 0.18), rgba(15, 23, 42, 0.96));
}

.closing-banner h2 {
  margin: 0;
  font-size: clamp(1.3rem, 2vw, 2rem);
}

.sponsor-flow {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 1.25rem;
  margin-bottom: 1.75rem;
}

.qr-panel,
.status-panel {
  background: rgba(15, 23, 42, 0.84);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 22px;
  padding: 1.25rem;
}

.qr-header,
.status-panel h2 {
  margin-bottom: 1rem;
}

.qr-header h2,
.status-panel h2 {
  margin: 0.5rem 0 0;
  font-size: clamp(1.4rem, 2vw, 2.1rem);
  line-height: 1.3;
}

.qr-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(191, 219, 254, 0.9));
  border-radius: 18px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.request-meta {
  display: grid;
  gap: 0.7rem;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 0.8rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.62);
  border: 1px solid rgba(148, 163, 184, 0.14);
  color: rgba(224, 242, 254, 0.8);
}

.meta-row strong {
  color: #f8fafc;
}

.action-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 1rem 0;
}

.secondary-button {
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.5);
  border-radius: 999px;
  padding: 0.9rem 1.5rem;
  background: rgba(15, 23, 42, 0.7);
  color: #ecfeff;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
}

.status-panel p {
  color: rgba(224, 242, 254, 0.78);
  line-height: 1.65;
  margin: 0;
}

.payload-box {
  display: grid;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  background: rgba(2, 6, 23, 0.7);
  border: 1px solid rgba(103, 232, 249, 0.14);
}

.payload-label {
  color: #67e8f9;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.payload-box code {
  white-space: pre-wrap;
  word-break: break-all;
  color: #dbeafe;
  font-family: 'SFMono-Regular', 'Consolas', monospace;
  font-size: 0.78rem;
}

.primary-button {
  appearance: none;
  border: 0;
  border-radius: 999px;
  padding: 0.9rem 1.5rem;
  background: linear-gradient(90deg, #22d3ee, #38bdf8);
  color: #02131b;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 12px 24px rgba(34, 211, 238, 0.22);
}

.primary-button:hover {
  transform: translateY(-1px);
}

@media (max-width: 860px) {
  .sponsor-flow,
  .stats-grid,
  .content-grid,
  .workflow-grid {
    grid-template-columns: 1fr;
  }

  .closing-banner {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
