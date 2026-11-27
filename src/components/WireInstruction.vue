<script setup lang="ts">
import { computed } from 'vue';

interface WireInstructionProps {
  isOpen?: boolean;
  investorName?: string;
  amount?: number;
  bankName?: string;
  beneficiary?: string;
  accountType?: string;
  accountNumber?: string;
  routingNumber?: string;
  memo?: string;
  email?: string;
}

const props = withDefaults(defineProps<WireInstructionProps>(), {
  isOpen: false,
  investorName: 'Anonymous investor',
  amount: 25000,
  bankName: 'Navy Federal Credit Union',
  beneficiary: 'IOPIC Sovereign Fund',
  accountType: 'Checking Account',
  accountNumber: '7221211217',
  routingNumber: '256074974',
  memo: 'Investor contribution',
  email: 'treasurer@iopic.io',
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'copy', copied: boolean): void;
  (e: 'email'): void;
}>();

const formattedAmount = computed(() =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(props.amount),
);

const instructionText = computed(() =>
  [
    'IOPIC direct bank transfer instruction',
    '',
    `Investor: ${props.investorName || 'Anonymous investor'}`,
    `Amount: ${formattedAmount.value}`,
    `Bank: ${props.bankName}`,
    `Beneficiary: ${props.beneficiary}`,
    `Account type: ${props.accountType}`,
    `Account number: ${props.accountNumber}`,
    `Routing number: ${props.routingNumber}`,
    `Memo: ${props.memo}`,
    `Contact: ${props.email}`,
    '',
    'Please email treasurer@iopic.io with your transfer confirmation and the investor name once the wire is sent.',
  ].join('\n'),
);

const close = () => emit('close');

const copyInstructions = async () => {
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    emit('copy', false);
    return;
  }

  try {
    await navigator.clipboard.writeText(instructionText.value);
    emit('copy', true);
  } catch {
    emit('copy', false);
  }
};

const emailInstructions = () => {
  const subject = encodeURIComponent(`IOPIC direct bank transfer - ${props.investorName || 'Investor'}`);
  const body = encodeURIComponent(instructionText.value);

  if (typeof window !== 'undefined') {
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  emit('email');
};
</script>

<template>
  <div v-if="isOpen" class="wire-instruction-overlay" aria-modal="true" role="dialog" aria-labelledby="wire-instruction-title">
    <div class="wire-instruction-panel">
      <div class="wire-instruction-header">
        <div>
          <p class="wire-instruction-kicker">Direct bank transfer</p>
          <h2 id="wire-instruction-title">Wire instructions</h2>
        </div>
        <button type="button" class="wire-close-button" aria-label="Close wire instructions" @click="close">
          ×
        </button>
      </div>

      <div class="wire-instruction-summary">
        <div class="wire-summary-pill">
          <span>Investor</span>
          <strong>{{ investorName }}</strong>
        </div>
        <div class="wire-summary-pill">
          <span>Amount</span>
          <strong>{{ formattedAmount }}</strong>
        </div>
      </div>

      <div class="wire-instruction-card">
        <div class="wire-row">
          <span>Bank</span>
          <strong>{{ bankName }}</strong>
        </div>
        <div class="wire-row">
          <span>Beneficiary</span>
          <strong>{{ beneficiary }}</strong>
        </div>
        <div class="wire-row">
          <span>Account type</span>
          <strong>{{ accountType }}</strong>
        </div>
        <div class="wire-row">
          <span>Account number</span>
          <strong>{{ accountNumber }}</strong>
        </div>
        <div class="wire-row">
          <span>Routing number</span>
          <strong>{{ routingNumber }}</strong>
        </div>
        <div class="wire-row">
          <span>Memo</span>
          <strong>{{ memo }}</strong>
        </div>
        <div class="wire-row">
          <span>Contact</span>
          <strong>{{ email }}</strong>
        </div>
      </div>

      <p class="wire-instruction-note">
        Please email {{ email }} with your transfer confirmation and the investor name once the wire is sent.
      </p>

      <div class="wire-actions">
        <button type="button" class="wire-primary-button" @click="copyInstructions">
          Copy wire instructions
        </button>
        <button type="button" class="wire-secondary-button" @click="emailInstructions">
          Email treasury
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wire-instruction-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 6, 23, 0.76);
  backdrop-filter: blur(6px);
  padding: 1.5rem;
}

.wire-instruction-panel {
  width: min(100%, 620px);
  border-radius: 24px;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(8, 15, 24, 0.92));
  box-shadow: 0 28px 60px rgba(2, 6, 23, 0.38);
  padding: 1.25rem;
  color: #e2e8f0;
}

.wire-instruction-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.wire-instruction-kicker {
  margin: 0 0 0.3rem;
  font-size: 0.62rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.wire-instruction-header h2 {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2rem);
  letter-spacing: -0.06em;
  color: #f8fafc;
}

.wire-close-button {
  width: 2.2rem;
  height: 2.2rem;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 999px;
  background: transparent;
  color: #cbd5e1;
  font-size: 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.wire-close-button:hover,
.wire-close-button:focus-visible {
  border-color: rgba(125, 211, 252, 0.48);
  color: #f8fafc;
  outline: none;
}

.wire-instruction-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.wire-summary-pill {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.78);
  padding: 0.8rem 0.9rem;
}

.wire-summary-pill span {
  font-size: 0.54rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.wire-summary-pill strong {
  color: #f8fafc;
  font-size: 0.9rem;
  letter-spacing: 0.04em;
}

.wire-instruction-card {
  display: grid;
  gap: 0.7rem;
  padding: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.78);
}

.wire-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.wire-row:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.wire-row span {
  display: inline-block;
  min-width: 140px;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.wire-row strong {
  text-align: right;
  font-size: 0.92rem;
  color: #f8fafc;
  word-break: break-word;
}

.wire-instruction-note {
  margin: 1rem 0 0;
  color: #dbeafe;
  line-height: 1.6;
}

.wire-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.wire-primary-button,
.wire-secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.9rem;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 150ms ease, border-color 150ms ease, opacity 150ms ease;
}

.wire-primary-button {
  border: 1px solid rgba(125, 211, 252, 0.38);
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(14, 116, 144, 0.2));
  color: #f0f9ff;
}

.wire-secondary-button {
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: rgba(15, 23, 42, 0.72);
  color: #dbeafe;
}

.wire-primary-button:hover,
.wire-primary-button:focus-visible,
.wire-secondary-button:hover,
.wire-secondary-button:focus-visible {
  transform: translateY(-1px);
  outline: none;
}

@media (max-width: 640px) {
  .wire-instruction-panel {
    padding: 1rem;
  }

  .wire-instruction-summary {
    grid-template-columns: 1fr;
  }

  .wire-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .wire-row strong {
    text-align: left;
  }

  .wire-actions {
    flex-direction: column;
  }

  .wire-primary-button,
  .wire-secondary-button {
    width: 100%;
  }
}
</style>
