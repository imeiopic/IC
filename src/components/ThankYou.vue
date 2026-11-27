<template>
  <div class="thank-you-page">
    <div class="thank-you-shell">
      <p class="eyebrow">NODE_GROUNDING</p>
      <h1>THANK_YOU</h1>
      <p class="subtitle">Your contribution has been grounded in the TPE Mass.</p>

      <div class="video-panel">
        <button class="preview-button" type="button" @click="showVideo = true">
          Launch grounding video
        </button>
      </div>

      <div class="summary-card">
        <div class="summary-row">
          <span>Status</span>
          <strong>Grounding confirmed</strong>
        </div>
        <div class="summary-row">
          <span>Settlement</span>
          <strong>{{ paymentSummary }}</strong>
        </div>
        <div class="summary-row">
          <span>Members</span>
          <strong>{{ memberCount }}</strong>
        </div>
      </div>

      <div class="action-group">
        <button class="primary-button" @click="continueToIdentity">CONTINUE_TO_IDENTITY</button>
        <button class="secondary-button" @click="returnToMesh">RETURN_TO_MESH</button>
      </div>
    </div>

    <YouTubeViewer
      :show="showVideo"
      video-url="https://youtu.be/gmVdnK9kyPw"
      title="Grounding confirmation"
      @close="showVideo = false"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import YouTubeViewer from '@/components/YouTubeViewer.vue';

type GroundingPaymentState = {
  memberCount?: number;
  quote?: { usd?: number; io?: number };
  status?: string;
};

const router = useRouter();
const paymentState = ref<GroundingPaymentState | null>(null);
const showVideo = ref(true);

const readPaymentState = (): GroundingPaymentState | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const rawValue = window.localStorage.getItem('iopic-grounding-payment');
    return rawValue ? (JSON.parse(rawValue) as GroundingPaymentState) : null;
  } catch (error) {
    console.warn('[ThankYou] Failed to read payment state:', error);
    return null;
  }
};

const memberCount = computed(() => paymentState.value?.memberCount ?? 12);
const paymentSummary = computed(() => {
  const usd = paymentState.value?.quote?.usd ?? 0;
  return `${usd} USD`;
});

const continueToIdentity = () => {
  router.push('/onboarding');
};

const returnToMesh = () => {
  router.push('/');
};

onMounted(() => {
  paymentState.value = readPaymentState();
});
</script>

<style scoped>
.thank-you-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 35%), linear-gradient(180deg, #020817, #01060d 65%);
  color: #e2f7ff;
  padding: 32px 16px;
}

.thank-you-shell {
  width: min(760px, 100%);
  background: rgba(8, 15, 25, 0.88);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 32px 24px;
  box-shadow: 0 0 28px rgba(34, 211, 238, 0.08);
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  color: #7dd3fc;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 12px;
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: 0.1em;
}

.subtitle {
  margin: 0 0 24px;
  color: #bfe8ff;
  font-size: 1rem;
}

.video-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(125, 211, 252, 0.22);
  background: rgba(2, 8, 20, 0.7);
}

.preview-button {
  width: min(100%, 260px);
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.5);
  background: rgba(15, 23, 42, 0.9);
  color: #e2f7ff;
  padding: 0.9rem 1.2rem;
  cursor: pointer;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.preview-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 20px rgba(125, 211, 252, 0.22);
}

.summary-card {
  margin-top: 22px;
  padding: 12px 0 0;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
  color: #dfeafe;
}

.summary-row span {
  color: #7dd3fc;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.summary-row strong {
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.action-group {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 24px;
}

.primary-button,
.secondary-button {
  width: 100%;
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.9);
  color: #f0f9ff;
  padding: 0.9rem 1rem;
  font: inherit;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
}

.primary-button {
  background: linear-gradient(135deg, #22d3ee, #0891b2);
  border-color: rgba(103, 232, 249, 0.8);
  color: #03131d;
  font-weight: 800;
}

.secondary-button {
  background: transparent;
  color: #bfe8ff;
}

.primary-button:hover,
.secondary-button:hover {
  transform: translateY(-1px);
}
</style>
