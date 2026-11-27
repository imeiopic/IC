<template>
  <div class="grounding-page">
    <div class="grounding-shell">
      <header class="grounding-header">
        <p class="eyebrow">NODE_GROUNDING</p>
        <h1>LOCAL_GROUNDING_FLOW</h1>
      </header>

      <section class="card-grid">
        <div class="card main-card">
          <label class="field">
            <span>Grounding scope</span>
            <select v-model="fundingMode">
              <option value="grounding">Grounding pays</option>
              <option value="invitee">Invitee pays</option>
            </select>
          </label>

          <label class="field">
            <span>Members</span>
            <input v-model.number="memberCount" type="number" min="1" step="1" />
          </label>

          <label class="field">
            <span>Payment method</span>
            <select v-model="paymentMethod">
              <option value="bank">Linked bank account</option>
              <option value="sponsor">Entity sponsorship code</option>
            </select>
          </label>

          <template v-if="paymentMethod === 'bank'">
            <label class="field">
              <span>Selected bank</span>
              <select v-model="selectedBankId">
                <option disabled value="">Select a linked bank</option>
                <option v-for="bank in linkedBanks" :key="bank.id" :value="bank.id">
                  {{ bank.name }}
                </option>
              </select>
            </label>

            <label class="field">
              <span>Account holder name</span>
              <input v-model.trim="billingName" type="text" autocomplete="name" />
            </label>

            <label class="authorization">
              <input v-model="achAuthorized" type="checkbox" />
              <span>I authorize the direct transfer for {{ quote.usd }} USD.</span>
            </label>
          </template>

          <template v-if="paymentMethod === 'sponsor'">
            <label class="field">
              <span>Entity sponsor code</span>
              <input v-model.trim="sponsorCode" type="text" autocomplete="off" placeholder="SPON-..." />
            </label>
            <label class="authorization sponsor-authorization">
              <input v-model="sponsorCodeAuthorized" type="checkbox" />
              <span>I confirm that a sponsor covered the grounding payment.</span>
            </label>
          </template>

          <div class="quote-box">
            <div class="quote-label">Quote</div>
            <div class="quote-value">{{ quote.usd }} USD / {{ quote.io }} IO</div>
          </div>
        </div>

        <aside class="card side-card">
          <div class="summary-row">
            <span>Payment model</span>
            <strong>{{ fundingModeLabel }}</strong>
          </div>
          <div class="summary-row">
            <span>Grounding amount</span>
            <strong>{{ quote.usd }} USD</strong>
          </div>
          <div class="summary-row">
            <span>Node status</span>
            <strong>{{ statusLabel }}</strong>
          </div>

          <button class="primary-button" :disabled="!canPay" @click="initializeGroundingPayment">
            {{ isProcessing ? 'INITIALIZING...' : 'INITIATE_PAYMENT' }}
          </button>
          <button class="secondary-button" @click="router.push('/onboarding')">CONTINUE_TO_IDENTITY</button>
        </aside>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ValueMesh } from '@/services/ValueMesh';
import { useBankLinkingStore } from '@/stores/bankLinking';

const router = useRouter();
const route = useRoute();
const bankLinkingStore = useBankLinkingStore();
const memberCount = ref(12);
const fundingMode = ref<'grounding' | 'invitee'>('grounding');
const paymentMethod = ref<'bank' | 'sponsor'>(bankLinkingStore.linkedBanks.some((bank) => bank.status === 'active' && bank.accountId) ? 'bank' : 'sponsor');
const selectedBankId = ref('');
const billingName = ref('');
const achAuthorized = ref(false);
const sponsorCode = ref('');
const sponsorCodeAuthorized = ref(false);
const isProcessing = ref(false);
const paymentStatus = ref<'pending' | 'initialized' | 'cancelled'>('pending');
const linkedBanks = computed(() => bankLinkingStore.linkedBanks.filter((bank) => bank.status === 'active' && Boolean(bank.accountId)));

const quote = computed(() => ValueMesh.quoteGrounding(Math.max(1, Number.isFinite(memberCount.value) ? memberCount.value : 1), 0));
const fundingModeLabel = computed(() => (fundingMode.value === 'grounding' ? 'Grounding pays' : 'Invitee pays'));
const statusLabel = computed(() => (paymentStatus.value === 'initialized' ? 'GROUNDING_PREFIX_READY' : paymentStatus.value === 'cancelled' ? 'PAYMENT_CANCELLED' : 'WAITING_FOR_PAYMENT'));
const selectedBank = computed(() => linkedBanks.value.find((bank) => bank.id === selectedBankId.value));
const canPay = computed(() => {
  if (isProcessing.value || paymentStatus.value === 'initialized' || !Number.isSafeInteger(memberCount.value) || memberCount.value < 1) return false;
  if (paymentMethod.value === 'sponsor') return Boolean(sponsorCode.value.trim() && sponsorCodeAuthorized.value);
  return Boolean(selectedBank.value && billingName.value.trim() && achAuthorized.value);
});

const persistPaymentState = (nextStatus: 'initialized' | 'cancelled' = 'initialized') => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('iopic-grounding-payment', JSON.stringify({
    memberCount: memberCount.value,
    fundingMode: fundingMode.value,
    quote: { usd: quote.value.usd, io: quote.value.io },
    status: nextStatus,
    initializedAt: new Date().toISOString(),
  }));
};

const initializeGroundingPayment = async () => {
  if (!canPay.value) return;
  isProcessing.value = true;
  try {
    paymentStatus.value = 'initialized';
    persistPaymentState('initialized');
    void router.push('/onboarding');
  } finally {
    isProcessing.value = false;
  }
};

if (route.query.status === 'success') {
  paymentStatus.value = 'initialized';
  persistPaymentState('initialized');
} else if (route.query.status === 'cancelled') {
  paymentStatus.value = 'cancelled';
  persistPaymentState('cancelled');
}
</script>

<style scoped>
.grounding-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 35%), linear-gradient(180deg, #020817, #01060d 65%);
  color: #e2f7ff;
  padding: 32px 16px;
}
.grounding-shell { width: min(820px, 100%); }
.eyebrow { margin: 0 0 8px; font-size: 0.72rem; letter-spacing: 0.2em; color: #7dd3fc; text-transform: uppercase; }
h1 { margin: 0 0 16px; font-size: clamp(2rem, 3vw, 3rem); font-weight: 900; }
.card-grid { display: grid; grid-template-columns: 1.5fr 0.9fr; gap: 20px; }
.card { background: rgba(8, 15, 25, 0.96); border: 1px solid rgba(125, 211, 252, 0.2); border-radius: 1.2rem; padding: 1.2rem; }
.main-card, .side-card { display: grid; gap: 12px; }
.field { display: grid; gap: 8px; color: #cfeaf6; font-size: 0.75rem; letter-spacing: 0.08em; text-transform: uppercase; }
input, select { width: 100%; border-radius: 10px; border: 1px solid rgba(125, 211, 252, 0.2); background: rgba(15, 23, 42, 0.9); color: #ecfeff; padding: 0.75rem 0.85rem; }
.authorization { display: flex; align-items: flex-start; gap: 10px; color: #dbeafe; line-height: 1.5; }
.authorization input { width: auto; margin-top: 4px; }
.quote-box { margin-top: 8px; border: 1px solid rgba(103, 232, 249, 0.25); background: rgba(14, 165, 233, 0.06); border-radius: 12px; padding: 0.9rem; }
.quote-label { color: #7dd3fc; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.12em; }
.quote-value { margin-top: 0.25rem; color: #ecfeff; font-weight: 900; }
.summary-row { display: flex; justify-content: space-between; gap: 12px; color: #dbeafe; }
.primary-button, .secondary-button { width: 100%; border-radius: 12px; padding: 0.85rem 1rem; font-weight: 900; letter-spacing: 0.12em; text-transform: uppercase; }
.primary-button { border: 1px solid rgba(103, 232, 249, 0.4); background: linear-gradient(135deg, rgba(103, 232, 249, 0.22), rgba(56, 189, 248, 0.12)); color: #ecfeff; }
.secondary-button { border: 1px solid rgba(148, 163, 184, 0.28); background: transparent; color: #dbeafe; }
@media (max-width: 768px) { .card-grid { grid-template-columns: 1fr; } }
</style>
