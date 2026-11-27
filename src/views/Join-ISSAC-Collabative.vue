<template>
  <div class="join-issac-page">
    <div v-if="isSplashVisible" class="join-issac-splash" aria-live="polite">
      <img :src="joinSplashImage" alt="ISSAC join splash" class="join-issac-splash-image" />
    </div>

    <div class="join-issac-shell">
      <header class="join-issac-header">
        <p class="eyebrow">JOIN ISSAC</p>
        <h1>COLLABORATIVE ONBOARDING</h1>
        <p class="subtitle">
          Establish your sovereign membership, align your governance scope, and complete the payment authorization to enter the global mesh.
        </p>

        <div class="step-indicator" aria-label="Onboarding progress">
          <span v-for="(label, index) in steps" :key="label" :class="{ active: currentStep === index, complete: currentStep > index }">
            {{ label }}
          </span>
        </div>
      </header>

      <main class="join-issac-grid">
        <section class="panel form-panel">
          <div v-if="currentStep === 0" class="step-block">
            <div class="section-label">01 / Identity</div>
            <h2>Verify your representative profile</h2>

            <div class="field-grid">
              <label class="field">
                <span>Full legal name</span>
                <input v-model="applicant.fullName" type="text" placeholder="Avery Stone" />
              </label>

              <label class="field">
                <span>Work email</span>
                <input v-model="applicant.email" type="email" placeholder="avery@company.com" />
              </label>

              <label class="field">
                <span>Organization</span>
                <input v-model="applicant.organization" type="text" placeholder="Northwind Labs" />
              </label>

              <label class="field">
                <span>Primary role</span>
                <template v-if="roleOptions.length <= 1">
                  <div class="single-option-readout">{{ applicant.role }}</div>
                </template>
                <select v-else v-model="applicant.role">
                  <option value="Founder">Founder</option>
                  <option value="Operator">Operator</option>
                  <option value="Advisor">Advisor</option>
                  <option value="Investor">Investor</option>
                  <option value="Institution">Institution</option>
                </select>
              </label>
            </div>
          </div>

          <div v-else-if="currentStep === 1" class="step-block">
            <div class="section-label">02 / Membership</div>
            <h2>Select your collaborative tier</h2>

            <div class="tier-list">
              <button
                v-for="tier in tiers"
                :key="tier.id"
                type="button"
                class="tier-card"
                :class="{ selected: applicant.tierId === tier.id }"
                @click="applicant.tierId = tier.id"
              >
                <div class="tier-topline">
                  <span class="tier-name">{{ tier.name }}</span>
                  <span class="tier-price">${{ tier.price.toLocaleString() }}</span>
                </div>
                <p>{{ tier.description }}</p>
              </button>
            </div>

            <div class="field-grid compact">
              <label class="field">
                <span>Members covered</span>
                <input v-model.number="memberCount" type="number" min="1" max="500" step="1" />
              </label>

              <label class="field">
                <span>Funding model</span>
                <template v-if="fundingModeOptions.length <= 1">
                  <div class="single-option-readout">{{ fundingModeLabel }}</div>
                </template>
                <select v-else v-model="fundingMode">
                  <option value="self">Self-funded</option>
                  <option value="sponsor">Sponsor funded</option>
                  <option value="invitee">Invitee funded</option>
                </select>
              </label>
            </div>
          </div>

          <div v-else-if="currentStep === 2" class="step-block">
            <div class="section-label">03 / Payment</div>
            <h2>Authorize the onboarding payment</h2>

            <div class="field payment-method-field">
              <span>Payment method</span>
              <div class="payment-method-readout" aria-live="polite">
                <span class="payment-method-badge">DIRECT BANK TRANSFER</span>
                <small>Unified Tokenomics requires a direct bank rail; no alternate checkout path is used.</small>
              </div>
            </div>

            <div class="bank-payment-block">
              <template v-if="linkedBanks.length > 0">
                <div class="bank-selector-header">
                  <span>Choose the bank node</span>
                  <div class="bank-mode-toggle" role="tablist" aria-label="Bank payment mode">
                    <button type="button" class="bank-mode-button" :class="{ active: paymentBankSplitMode === 'single' }" @click="paymentBankSplitMode = 'single'">
                      Single bank
                    </button>
                    <button type="button" class="bank-mode-button" :class="{ active: paymentBankSplitMode === 'multiple' }" @click="selectMultiBankMode()">
                      Split total
                    </button>
                  </div>
                  <button type="button" class="inline-link-button" @click="router.push('/banking')">Link another</button>
                </div>

                <template v-if="paymentBankSplitMode === 'single'">
                  <template v-if="linkedBanks.length === 1">
                    <div class="bank-choice-card selected static-choice-card">
                      <span class="bank-choice-name">{{ linkedBanks[0].name }}</span>
                      <span class="bank-choice-meta">{{ linkedBanks[0].accountId ? 'Account ready for settlement' : 'Awaiting final bank verification' }}</span>
                    </div>
                  </template>

                  <div v-else class="bank-choice-grid">
                    <button
                      v-for="bank in linkedBanks"
                      :key="bank.id"
                      type="button"
                      class="bank-choice-card"
                      :class="{ selected: selectedBankId === bank.id }"
                      @click="selectedBankId = bank.id"
                    >
                      <span class="bank-choice-name">{{ bank.name }}</span>
                      <span class="bank-choice-meta">{{ bank.accountId ? 'Account ready for settlement' : 'Awaiting final bank verification' }}</span>
                    </button>
                  </div>
                </template>

                <template v-else>
                  <div class="bank-choice-grid">
                    <button
                      v-for="bank in linkedBanks"
                      :key="bank.id"
                      type="button"
                      class="bank-choice-card"
                      :class="{ selected: selectedBankIds.includes(bank.id) }"
                      @click="toggleBankSelection(bank.id)"
                    >
                      <span class="bank-choice-name">{{ bank.name }}</span>
                      <span class="bank-choice-meta">{{ bank.accountId ? 'Add this bank to the payment total' : 'Awaiting final bank verification' }}</span>
                    </button>
                  </div>

                  <div v-if="selectedBankIds.length > 0" class="bank-split-grid">
                    <div v-for="bank in linkedBanks.filter((item) => selectedBankIds.includes(item.id))" :key="bank.id" class="bank-split-row">
                      <div class="bank-split-header">
                        <strong>{{ bank.name }}</strong>
                        <span>${{ formatCurrency(getBankSplitAmount(bank.id)) }}</span>
                      </div>
                      <div class="split-input-wrap">
                        <label>
                          <span>Percent</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="1"
                            :value="bankSplitPercentages[bank.id] ?? 0"
                            @input="updateBankSplitPercent(bank.id, Number(($event.target as HTMLInputElement).value || 0))"
                          />
                        </label>
                        <div class="split-pill">{{ bankSplitPercentages[bank.id] ?? 0 }}%</div>
                      </div>
                    </div>
                  </div>

                  <div v-if="selectedBankIds.length > 0" class="bank-split-summary">
                    <span>Total allocated</span>
                    <strong>{{ totalBankSplitPercent }}%</strong>
                    <small :class="{ 'text-warning': totalBankSplitPercent !== 100 }">
                      {{ totalBankSplitPercent === 100 ? 'Fully allocated across selected banks.' : `${100 - totalBankSplitPercent}% remaining` }}
                    </small>
                  </div>
                </template>
              </template>

              <template v-else>
                <p class="bank-link-note">
                  Link a bank account before authorizing the direct transfer.
                  <button type="button" class="inline-link-button" @click="router.push('/banking')">Link bank</button>
                </p>
              </template>
            </div>

            <div class="payment-status" :class="{ success: paymentStatus === 'initialized', warn: paymentStatus === 'pending' }">
              {{ paymentStatusLabel }}
            </div>

            <div class="payment-card">
              <div class="summary-row">
                <span>Selected tier</span>
                <strong>{{ selectedTier?.name }}</strong>
              </div>
              <div class="summary-row">
                <span>Funding</span>
                <strong>{{ fundingModeLabel }}</strong>
              </div>
              <div class="summary-row">
                <span>Members</span>
                <strong>{{ memberCount }}</strong>
              </div>
              <div class="summary-row total-row">
                <span>Estimated total</span>
                <strong>${{ quote.usd.toLocaleString() }} USD</strong>
              </div>
            </div>

            <p class="helper-copy">
              This payment authorizes ISSAC membership and begins the governance, identity, and mesh coordination sequence.
            </p>
          </div>

          <div v-else class="step-block">
            <div class="section-label">04 / Review</div>
            <h2>Review and confirm your application</h2>

            <div class="review-grid">
              <div><span>Representative</span><strong>{{ applicant.fullName || 'Pending' }}</strong></div>
              <div><span>Email</span><strong>{{ applicant.email || 'Pending' }}</strong></div>
              <div><span>Organization</span><strong>{{ applicant.organization || 'Independent' }}</strong></div>
              <div><span>Role</span><strong>{{ applicant.role }}</strong></div>
              <div><span>Tier</span><strong>{{ selectedTier?.name }}</strong></div>
              <div><span>Members</span><strong>{{ memberCount }}</strong></div>
              <div><span>Funding</span><strong>{{ fundingModeLabel }}</strong></div>
              <div><span>Payment</span><strong>{{ paymentMethod === 'bank' ? selectedBankLabel : 'Card' }}</strong></div>
              <div><span>Total</span><strong>${{ quote.usd.toLocaleString() }} USD</strong></div>
            </div>
          </div>

          <div v-if="formError" class="message error-message">{{ formError }}</div>
          <div v-if="successMessage" class="message success-message">{{ successMessage }}</div>

          <div class="action-row">
            <button v-if="currentStep > 0" type="button" class="secondary-button" @click="backStep">
              Back
            </button>

            <button
              type="button"
              class="primary-button"
              :disabled="isProcessing"
              @click="handlePrimaryAction"
            >
              {{ primaryActionLabel }}
            </button>
          </div>
        </section>

        <aside class="panel summary-panel">
          <div class="summary-card">
            <p class="summary-kicker">Membership summary</p>
            <h3>{{ selectedTier?.name }}</h3>
            <div class="summary-line">
              <span>Estimated total</span>
              <strong>${{ quote.usd.toLocaleString() }} USD</strong>
            </div>
            <div class="summary-line">
              <span>IO equivalent</span>
              <strong>{{ quote.io }} IO</strong>
            </div>
            <div class="summary-line">
              <span>Payment mode</span>
              <strong>{{ fundingModeLabel }}</strong>
            </div>
            <div class="summary-line">
              <span>Settlement</span>
              <strong>{{ paymentMethod === 'bank' ? selectedBankLabel : 'Card' }}</strong>
            </div>
            <div class="summary-line">
              <span>Governance queue</span>
              <strong>{{ queueLabel }}</strong>
            </div>
          </div>

          <div class="info-card">
            <p class="summary-kicker">ISSAC standards</p>
            <ul>
              <li>Global council alignment</li>
              <li>Membership + onboarding clearance</li>
              <li>Mesh governance and payment authorization</li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useBankLinkingStore } from '@/stores/bankLinking';

const joinSplashImage = '/assets/images/joinslash.jpg';

const steps = ['Identity', 'Membership', 'Payment', 'Review'];

type FundingMode = 'self' | 'sponsor' | 'invitee';
type PaymentMethod = 'bank';

type Tier = {
  id: string;
  name: string;
  price: number;
  description: string;
};

const route = useRoute();
const router = useRouter();
const bankLinkingStore = useBankLinkingStore();

const currentStep = ref(0);
const memberCount = ref(1);
const fundingMode = ref<FundingMode>('self');
const paymentMethod = ref<PaymentMethod>('bank');
const paymentBankSplitMode = ref<'single' | 'multiple'>('single');
const selectedBankId = ref('');
const selectedBankIds = ref<string[]>([]);
const bankSplitPercentages = ref<Record<string, number>>({});
const billingName = ref('');
const achAuthorized = ref(false);
const isProcessing = ref(false);
const isSplashVisible = ref(true);
const formError = ref('');
const successMessage = ref('');
const paymentStatus = ref<'pending' | 'initialized' | 'cancelled'>('pending');
const MIN_SPLASH_VISIBLE_MS = 2000;
const SPLASH_HOLD_MS = 3000;
let splashTimeoutId: number | undefined;

const roleOptions = ['Founder', 'Operator', 'Advisor', 'Investor', 'Institution'] as const;
const fundingModeOptions = ['self', 'sponsor', 'invitee'] as const;
const formatCurrency = (value: number) => `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value)}`;

const applicant = reactive({
  fullName: '',
  email: '',
  organization: '',
  role: 'Founder',
  tierId: 'founding',
});

const tiers: Tier[] = [
  {
    id: 'founding',
    name: 'Founding Member',
    price: 25000,
    description: 'Full governance participation for mission-aligned founders and operators.',
  },
  {
    id: 'institutional',
    name: 'Institutional Partner',
    price: 75000,
    description: 'Shared stewardship for institutions, public bodies, and infrastructure leaders.',
  },
  {
    id: 'advisory',
    name: 'Advisory Council',
    price: 18000,
    description: 'Strategic participation with direct advisory and policy contribution pathways.',
  },
];

const selectedTier = computed(() => tiers.find((tier) => tier.id === applicant.tierId) ?? tiers[0]);
const linkedBanks = computed(() =>
  bankLinkingStore.linkedBanks.filter((bank) => bank.status === 'active' && Boolean(bank.accountId)),
);

watch(
  linkedBanks,
  (banks) => {
    if (banks.length === 0) {
      selectedBankId.value = '';
      selectedBankIds.value = [];
      return;
    }

    const validBankIds = new Set(banks.map((bank) => bank.id));
    selectedBankIds.value = selectedBankIds.value.filter((id) => validBankIds.has(id));

    if (!banks.some((bank) => bank.id === selectedBankId.value)) {
      selectedBankId.value = banks[0]?.id ?? '';
    }

    if (paymentBankSplitMode.value === 'multiple' && selectedBankIds.value.length === 0) {
      selectedBankIds.value = banks.map((bank) => bank.id);
      ensureBankSplitPercentages();
    }
  },
  { immediate: true },
);

watch(
  () => applicant.role,
  (role) => {
    if (!roleOptions.includes(role as (typeof roleOptions)[number])) {
      applicant.role = roleOptions[0];
    }
  },
  { immediate: true },
);

watch(
  () => applicant.tierId,
  (tierId) => {
    if (!tiers.some((tier) => tier.id === tierId)) {
      applicant.tierId = tiers[0]?.id ?? 'founding';
    }
  },
  { immediate: true },
);

watch(
  fundingMode,
  (mode) => {
    if (!fundingModeOptions.includes(mode as (typeof fundingModeOptions)[number])) {
      fundingMode.value = fundingModeOptions[0];
    }
  },
  { immediate: true },
);

watch([paymentMethod, selectedBankId], () => {
  achAuthorized.value = false;
});

const fundingModeLabel = computed(() => {
  if (fundingMode.value === 'sponsor') return 'Sponsor funded';
  if (fundingMode.value === 'invitee') return 'Invitee funded';
  return 'Self-funded';
});

const selectedBankLabel = computed(() => {
  if (paymentBankSplitMode.value === 'multiple') {
    if (selectedBankIds.value.length === 0) return 'No bank selected';
    const names = linkedBanks.value
      .filter((bank) => selectedBankIds.value.includes(bank.id))
      .map((bank) => bank.name);
    return names.length > 0 ? names.join(', ') : 'No bank selected';
  }

  const bank = linkedBanks.value.find((item) => item.id === selectedBankId.value);
  return bank?.name || 'No bank selected';
});

const totalBankSplitPercent = computed(() =>
  selectedBankIds.value.reduce((total, bankId) => total + (bankSplitPercentages.value[bankId] ?? 0), 0),
);

const queueLabel = computed(() => {
  if (currentStep.value >= 3 && paymentStatus.value === 'initialized') return 'Approved';
  if (currentStep.value >= 2) return 'Awaiting payment';
  return 'Queued';
});

const quote = computed(() => {
  const base = selectedTier.value.price;
  const multiplier = Math.max(1, Number.isFinite(memberCount.value) ? memberCount.value : 1);
  const modifier = fundingMode.value === 'sponsor' ? 0.9 : fundingMode.value === 'invitee' ? 0.75 : 1;
  const usd = Math.round(base * multiplier * modifier);
  return {
    usd,
    io: Math.max(1, Math.round(usd / 12)),
  };
});

const paymentStatusLabel = computed(() => {
  if (paymentStatus.value === 'initialized') return 'Direct bank transfer authorized';
  if (paymentStatus.value === 'cancelled') return 'Direct bank transfer cancelled';
  return paymentBankSplitMode.value === 'multiple'
    ? 'Awaiting bank split authorization'
    : 'Awaiting direct bank authorization';
});

const primaryActionLabel = computed(() => {
  if (currentStep.value === 0) return 'Continue to membership';
  if (currentStep.value === 1) return 'Continue to payment';
  if (currentStep.value === 2) {
    if (paymentBankSplitMode.value === 'multiple') {
      return isProcessing.value ? 'Processing...' : 'Authorize split bank transfer';
    }
    return isProcessing.value ? 'Processing...' : 'Authorize direct bank transfer';
  }
  return 'Confirm application';
});

const ensureBankSplitPercentages = () => {
  if (selectedBankIds.value.length === 0) {
    bankSplitPercentages.value = {};
    return;
  }

  const next = { ...bankSplitPercentages.value };
  const share = 100 / selectedBankIds.value.length;
  selectedBankIds.value.forEach((bankId) => {
    const currentValue = Number(next[bankId] ?? share);
    next[bankId] = Number(Math.max(0, Math.min(100, currentValue)).toFixed(2));
  });

  const total = selectedBankIds.value.reduce((sum, bankId) => sum + (next[bankId] ?? 0), 0);
  if (total !== 100 && total > 0) {
    const normalizedShare = 100 / selectedBankIds.value.length;
    selectedBankIds.value.forEach((bankId) => {
      next[bankId] = Number(normalizedShare.toFixed(2));
    });
  }

  bankSplitPercentages.value = next;
};

const toggleBankSelection = (bankId: string) => {
  if (selectedBankIds.value.includes(bankId)) {
    selectedBankIds.value = selectedBankIds.value.filter((id) => id !== bankId);
    delete bankSplitPercentages.value[bankId];
    ensureBankSplitPercentages();
    return;
  }

  selectedBankIds.value = [...selectedBankIds.value, bankId];
  ensureBankSplitPercentages();
};

const updateBankSplitPercent = (bankId: string, value: number) => {
  const numericValue = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  bankSplitPercentages.value[bankId] = numericValue;
};

const getBankSplitAmount = (bankId: string) => {
  const percent = bankSplitPercentages.value[bankId] ?? 0;
  return quote.value.usd * (percent / 100);
};

const selectMultiBankMode = () => {
  paymentBankSplitMode.value = 'multiple';
  if (linkedBanks.value.length > 0) {
    const nextSelected = selectedBankIds.value.length > 0 ? selectedBankIds.value : linkedBanks.value.map((bank) => bank.id);
    selectedBankIds.value = nextSelected;
    ensureBankSplitPercentages();
  }
};

const persistDraft = () => {
  if (typeof window === 'undefined') return;

  const record = {
    fullName: applicant.fullName,
    email: applicant.email,
    organization: applicant.organization,
    role: applicant.role,
    tierId: applicant.tierId,
    memberCount: memberCount.value,
    fundingMode: fundingMode.value,
    paymentMethod: paymentMethod.value,
    paymentBankSplitMode: paymentBankSplitMode.value,
    selectedBankId: selectedBankId.value,
    selectedBankIds: selectedBankIds.value,
    bankSplitPercentages: bankSplitPercentages.value,
    billingName: billingName.value,
    achAuthorized: achAuthorized.value,
    quote: quote.value,
    paymentStatus: paymentStatus.value,
    currentStep: currentStep.value,
    updatedAt: new Date().toISOString(),
  };

  window.localStorage.setItem('issac-collab-draft', JSON.stringify(record));
};

const readDraft = () => {
  if (typeof window === 'undefined') return;

  try {
    const raw = window.localStorage.getItem('issac-collab-draft');
    if (!raw) return;

    const draft = JSON.parse(raw) as Partial<typeof applicant & {
      memberCount: number;
      fundingMode: FundingMode;
      paymentMethod: PaymentMethod;
      paymentBankSplitMode: 'single' | 'multiple';
      selectedBankId: string;
      selectedBankIds: string[];
      bankSplitPercentages: Record<string, number>;
      billingName: string;
      achAuthorized: boolean;
      currentStep: number;
    }>;
    if (!draft) return;

    applicant.fullName = draft.fullName || applicant.fullName;
    applicant.email = draft.email || applicant.email;
    applicant.organization = draft.organization || applicant.organization;
    applicant.role = draft.role || applicant.role;
    applicant.tierId = draft.tierId || applicant.tierId;
    memberCount.value = Number.isFinite(draft.memberCount) ? Number(draft.memberCount) : memberCount.value;
    fundingMode.value = draft.fundingMode || fundingMode.value;
    paymentMethod.value = draft.paymentMethod === 'bank' ? draft.paymentMethod : paymentMethod.value;
    paymentBankSplitMode.value = draft.paymentBankSplitMode === 'multiple' ? 'multiple' : 'single';
    selectedBankId.value = draft.selectedBankId || selectedBankId.value;
    selectedBankIds.value = Array.isArray(draft.selectedBankIds)
      ? draft.selectedBankIds.filter((id): id is string => typeof id === 'string')
      : linkedBanks.value.map((bank) => bank.id);
    if (draft.bankSplitPercentages && typeof draft.bankSplitPercentages === 'object') {
      bankSplitPercentages.value = Object.fromEntries(
        Object.entries(draft.bankSplitPercentages).filter(([key, value]) => typeof key === 'string' && Number.isFinite(value)),
      );
    }
    if (paymentBankSplitMode.value === 'multiple' && selectedBankIds.value.length > 0) {
      const defaultShare = 100 / selectedBankIds.value.length;
      selectedBankIds.value.forEach((id) => {
        const currentValue = Number(bankSplitPercentages.value[id] ?? defaultShare);
        bankSplitPercentages.value[id] = Number(Math.max(0, Math.min(100, currentValue)).toFixed(2));
      });
    }
    billingName.value = draft.billingName || applicant.fullName || billingName.value;
    achAuthorized.value = Boolean(draft.achAuthorized);
    if (Number.isInteger(draft.currentStep)) {
      currentStep.value = Math.min(Math.max(draft.currentStep, 0), steps.length - 1);
    }
  } catch {
    // Ignore stale or malformed persisted audit data.
  }
};

const validateIdentity = () => {
  if (!applicant.fullName.trim()) {
    formError.value = 'Please enter the representative full name.';
    return false;
  }

  if (!applicant.email.trim() || !applicant.email.includes('@')) {
    formError.value = 'Please provide a valid work email.';
    return false;
  }

  if (!billingName.value.trim() && applicant.fullName.trim()) {
    billingName.value = applicant.fullName.trim();
  }

  formError.value = '';
  return true;
};

const nextStep = () => {
  if (currentStep.value === 0) {
    if (!validateIdentity()) return;
  }

  if (currentStep.value === 1) {
    if (!selectedTier.value) {
      formError.value = 'Please select a membership tier.';
      return;
    }
    if (memberCount.value < 1) {
      formError.value = 'At least one member must be covered.';
      return;
    }
  }

  formError.value = '';
  currentStep.value = Math.min(currentStep.value + 1, steps.length - 1);
  persistDraft();
};

const backStep = () => {
  currentStep.value = Math.max(currentStep.value - 1, 0);
  formError.value = '';
  persistDraft();
};

const handlePrimaryAction = async () => {
  if (currentStep.value === 0) {
    nextStep();
    return;
  }

  if (currentStep.value === 1) {
    nextStep();
    return;
  }

  if (currentStep.value === 2) {
    if (paymentBankSplitMode.value === 'multiple') {
      if (selectedBankIds.value.length === 0) {
        formError.value = 'Select at least one bank to split the payment total across.';
        return;
      }

      if (totalBankSplitPercent.value !== 100) {
        formError.value = 'Allocate the full payment total across your selected banks before continuing.';
        return;
      }
    }

    await initializePayment();
    return;
  }

  if (currentStep.value === 3) {
    successMessage.value = 'Application confirmed. The ISSAC council review queue has been updated.';
    paymentStatus.value = 'initialized';
    currentStep.value = 3;
    persistDraft();
  }
};

const initializePayment = async () => {
  if (!validateIdentity()) return;

  isProcessing.value = true;
  formError.value = '';
  successMessage.value = '';

  try {
    if (paymentMethod.value !== 'bank') {
      throw new Error('Only direct bank transfer is supported for ISSAC onboarding.');
    }

    const selectedPaymentBanks =
      paymentBankSplitMode.value === 'multiple'
        ? linkedBanks.value.filter((bank) => selectedBankIds.value.includes(bank.id))
        : linkedBanks.value.filter((bank) => bank.id === selectedBankId.value);

    if (selectedPaymentBanks.length === 0) {
      throw new Error('Select at least one linked bank before continuing with the direct bank authorization.');
    }

    if (paymentBankSplitMode.value === 'multiple' && totalBankSplitPercent.value !== 100) {
      throw new Error('The total must be fully allocated across the selected banks before authorization.');
    }

    if (!billingName.value.trim()) {
      throw new Error('Enter the account holder name for the selected bank account.');
    }

    if (!achAuthorized.value) {
      throw new Error('Authorize the direct bank transfer before continuing.');
    }

    paymentStatus.value = 'initialized';
    currentStep.value = 3;
    successMessage.value = 'Direct bank transfer authorized. Welcome to the ISSAC Collaborative.';
    persistDraft();
  } catch (error) {
    paymentStatus.value = 'pending';
    console.error('[ISSAC Join] direct bank authorization failed:', error);
    formError.value = error instanceof Error ? error.message : 'Unable to complete direct bank authorization.';
  } finally {
    isProcessing.value = false;
  }
};

onMounted(() => {
  readDraft();

  const minimumVisibleMs = Math.max(MIN_SPLASH_VISIBLE_MS, SPLASH_HOLD_MS);
  splashTimeoutId = window.setTimeout(() => {
    isSplashVisible.value = false;
  }, minimumVisibleMs);

  const status = route.query.status;
  const sessionId = route.query.session_id;

  if (status === 'success') {
    paymentStatus.value = 'initialized';
    currentStep.value = 3;
    successMessage.value = `Payment confirmed${sessionId ? ` (${String(sessionId)})` : ''}. Your ISSAC onboarding is now in review.`;
  } else if (status === 'cancelled') {
    paymentStatus.value = 'cancelled';
    formError.value = 'Payment was cancelled. You can retry at any time.';
  }

  persistDraft();
});

onBeforeUnmount(() => {
  if (splashTimeoutId !== undefined) {
    window.clearTimeout(splashTimeoutId);
  }
});
</script>

<style scoped>
.join-issac-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 30%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(3, 7, 18, 1));
  color: #e2f7ff;
}

.join-issac-splash {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(2, 6, 23, 0.98);
  z-index: 40;
  overflow: hidden;
}

.join-issac-splash-image {
  width: 100vw;
  height: 100vh;
  object-fit: cover;
  object-position: center;
  border-radius: 0;
  box-shadow: none;
  animation: splash-fade 0.7s ease-out;
}

@keyframes splash-fade {
  from {
    opacity: 0;
    transform: scale(0.96);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

.join-issac-shell {
  width: min(1080px, 100%);
}

.join-issac-header {
  text-align: center;
  margin-bottom: 2rem;
}

.eyebrow {
  margin: 0 0 0.75rem;
  font-size: 0.72rem;
  letter-spacing: 0.32rem;
  text-transform: uppercase;
  color: #67e8f9;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 4rem);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 900;
}

.subtitle {
  max-width: 760px;
  margin: 1rem auto 0;
  color: rgba(224, 242, 254, 0.82);
  font-size: 1rem;
  line-height: 1.7;
}

.step-indicator {
  margin-top: 1.5rem;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.panel {
  background: linear-gradient(180deg, rgba(8, 15, 25, 0.94), rgba(12, 18, 28, 0.88));
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 24px;
  box-shadow: 0 18px 36px rgba(2, 6, 23, 0.32);
}

.step-indicator span {
  border: 1px solid rgba(103, 232, 249, 0.25);
  border-radius: 999px;
  padding: 0.45rem 0.8rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  background: rgba(15, 23, 42, 0.45);
  color: rgba(226, 247, 255, 0.7);
}

.step-indicator span.active {
  border-color: rgba(103, 232, 249, 0.8);
  background: rgba(34, 211, 238, 0.12);
  color: #e0f2fe;
}

.step-indicator span.complete {
  border-color: rgba(110, 231, 183, 0.7);
  color: #d1fae5;
}

.join-issac-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(280px, 0.9fr);
  gap: 1.5rem;
}

.form-panel {
  padding: 1.75rem;
}

.step-block h2 {
  margin: 0.5rem 0 1.25rem;
  font-size: clamp(1.5rem, 2vw, 2.1rem);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.section-label {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7dd3fc;
  font-size: 0.7rem;
  font-weight: 700;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field-grid.compact {
  margin-top: 1.25rem;
}

.payment-method-field {
  margin-bottom: 1.1rem;
}

.payment-method-readout {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 1rem 1.05rem;
  border-radius: 16px;
  border: 1px solid rgba(103, 232, 249, 0.28);
  background: rgba(15, 23, 42, 0.72);
}

.payment-method-badge {
  font-size: 0.8rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 800;
  color: #a5f3fc;
}

.payment-method-readout small {
  color: rgba(224, 242, 254, 0.76);
  line-height: 1.5;
}

.bank-payment-block {
  display: grid;
  gap: 1rem;
  margin-bottom: 1.2rem;
  padding: 1rem;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 16px;
  background: rgba(8, 47, 73, 0.12);
}

.bank-selector-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  color: #d9f5ff;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.bank-mode-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.bank-mode-button {
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.6);
  color: #d9f5ff;
  border-radius: 999px;
  padding: 0.45rem 0.7rem;
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
}

.bank-mode-button.active {
  background: rgba(34, 211, 238, 0.14);
  border-color: rgba(103, 232, 249, 0.8);
}

.bank-choice-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
}

.bank-choice-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  width: 100%;
  text-align: left;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.72);
  border-radius: 16px;
  color: inherit;
  padding: 0.9rem 1rem;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}

.bank-choice-card:hover,
.bank-choice-card.selected {
  border-color: rgba(103, 232, 249, 0.9);
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.18);
  transform: translateY(-1px);
}

.bank-choice-name {
  font-weight: 800;
  color: #f0f9ff;
}

.bank-choice-meta {
  color: rgba(224, 242, 254, 0.7);
  font-size: 0.72rem;
  line-height: 1.5;
}

.bank-split-grid {
  display: grid;
  gap: 0.75rem;
}

.bank-split-row {
  display: grid;
  gap: 0.65rem;
  padding: 0.8rem 0.9rem;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.58);
}

.bank-split-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  color: #e0f2fe;
}

.split-input-wrap {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 0.75rem;
}

.split-input-wrap label {
  display: grid;
  gap: 0.45rem;
  flex: 1;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #a5f3fc;
}

.split-input-wrap input {
  width: 100%;
  border: 1px solid rgba(103, 232, 249, 0.28);
  background: rgba(15, 23, 42, 0.72);
  color: #f0f9ff;
  border-radius: 10px;
  padding: 0.7rem 0.8rem;
  font: inherit;
}

.split-pill {
  min-width: 70px;
  padding: 0.55rem 0.65rem;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(103, 232, 249, 0.28);
  text-align: center;
  color: #ecfeff;
  font-weight: 700;
}

.bank-split-summary {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  background: rgba(8, 47, 73, 0.14);
  color: #d9f5ff;
}

.bank-split-summary strong {
  font-size: 1.1rem;
}

.bank-split-summary small {
  color: rgba(224, 242, 254, 0.7);
}

.text-warning {
  color: #fbbf24;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  color: #d9f5ff;
}

.field span {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #a5f3fc;
}

.field input,
.field select,
.single-option-readout {
  width: 100%;
  border: 1px solid rgba(103, 232, 249, 0.28);
  background: rgba(15, 23, 42, 0.72);
  color: #f0f9ff;
  border-radius: 14px;
  padding: 0.9rem 1rem;
  font: inherit;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.field input:focus,
.field select:focus {
  outline: none;
  border-color: rgba(103, 232, 249, 0.7);
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.12);
  background: rgba(15, 23, 42, 0.9);
}

.single-option-readout {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  text-align: left;
  cursor: default;
}

.static-choice-card {
  cursor: default;
}

.tier-list {
  display: grid;
  gap: 0.9rem;
}

.tier-card {
  width: 100%;
  text-align: left;
  border: 1px solid rgba(125, 211, 252, 0.22);
  background: rgba(15, 23, 42, 0.52);
  border-radius: 16px;
  color: inherit;
  padding: 1rem 1.1rem;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.tier-card.selected {
  border-color: rgba(34, 211, 238, 0.9);
  background: rgba(14, 116, 144, 0.18);
}

.tier-card:hover {
  transform: translateY(-1px);
}

.tier-topline {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-weight: 700;
}

.tier-name {
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.tier-price {
  color: #a5f3fc;
}

.tier-card p {
  margin: 0.75rem 0 0;
  color: rgba(224, 242, 254, 0.8);
  line-height: 1.5;
}

.authorization {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  color: rgba(224, 242, 254, 0.82);
  line-height: 1.5;
}

.authorization input {
  margin-top: 0.25rem;
}

.bank-link-note {
  margin: 0;
  color: rgba(224, 242, 254, 0.8);
}

.bank-link-row {
  display: flex;
  justify-content: flex-start;
}

.inline-link-button {
  border: 0;
  border-radius: 999px;
  padding: 0.5rem 0.9rem;
  background: rgba(34, 211, 238, 0.16);
  color: #ecfeff;
  cursor: pointer;
}

.bank-link-note .inline-link-button {
  margin-left: 0.5rem;
}

.payment-status {
  display: inline-block;
  margin: 0.75rem 0 1rem;
  padding: 0.45rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(103, 232, 249, 0.25);
  background: rgba(15, 23, 42, 0.5);
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.payment-status.success {
  border-color: rgba(110, 231, 183, 0.7);
  color: #d1fae5;
}

.payment-status.warn {
  border-color: rgba(251, 191, 36, 0.8);
  color: #fef3c7;
}

.payment-card,
.summary-card,
.info-card {
  background: linear-gradient(180deg, rgba(10, 24, 36, 0.86), rgba(15, 23, 42, 0.8));
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 18px;
  padding: 1rem 1.1rem;
  box-shadow: inset 0 1px 0 rgba(125, 211, 252, 0.08);
}

.summary-row {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

.summary-row:last-child {
  border-bottom: 0;
}

.summary-row span {
  color: rgba(186, 230, 253, 0.8);
}

.summary-row strong,
.total-row strong {
  color: #ecfeff;
}

.total-row {
  margin-top: 0.5rem;
  font-size: 1.05rem;
}

.helper-copy {
  margin-top: 1rem;
  color: rgba(224, 242, 254, 0.74);
  line-height: 1.6;
}

.review-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.review-grid div {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0.9rem 1rem;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(125, 211, 252, 0.14);
  border-radius: 12px;
}

.review-grid span {
  color: rgba(186, 230, 253, 0.8);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.review-grid strong {
  font-size: 1rem;
}

.message {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  font-size: 0.85rem;
}

.error-message {
  background: rgba(127, 29, 29, 0.16);
  border: 1px solid rgba(248, 113, 113, 0.4);
  color: #fecaca;
}

.success-message {
  background: rgba(20, 83, 45, 0.2);
  border: 1px solid rgba(74, 222, 128, 0.4);
  color: #dcfce7;
}

.action-row {
  margin-top: 1.5rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.primary-button,
.secondary-button {
  appearance: none;
  border: 0;
  border-radius: 999px;
  padding: 0.9rem 1.4rem;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.primary-button {
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.8), rgba(8, 47, 73, 0.9));
  color: white;
  border: 1px solid rgba(34, 211, 238, 0.7);
}

.secondary-button {
  background: rgba(15, 23, 42, 0.4);
  color: #dbeafe;
  border: 1px solid rgba(125, 211, 252, 0.2);
}

.primary-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.primary-button:not(:disabled):hover,
.secondary-button:hover {
  transform: translateY(-1px);
}

.summary-panel {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.summary-card {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.summary-kicker {
  margin: 0;
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #7dd3fc;
  font-weight: 700;
}

.summary-card h3 {
  margin: 0;
  font-size: 1.4rem;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: rgba(224, 242, 254, 0.8);
  padding-top: 0.35rem;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.info-card ul {
  margin: 0.9rem 0 0;
  padding-left: 1.1rem;
  color: rgba(224, 242, 254, 0.8);
  display: grid;
  gap: 0.6rem;
  line-height: 1.5;
}

@media (max-width: 880px) {
  .join-issac-grid {
    grid-template-columns: 1fr;
  }

  .field-grid,
  .review-grid {
    grid-template-columns: 1fr;
  }

  .action-row {
    flex-direction: column-reverse;
  }

  .primary-button,
  .secondary-button {
    width: 100%;
  }
}
</style>
