<template>
  <div class="banking-page">
    <div class="banking-shell">
      <header class="hero-panel">
        <div>
          <p class="eyebrow">NODE BANKING</p>
          <h1>Banking</h1>
        </div>
        <div class="status-pill" :class="{ active: bankLinkingStore.isBankLinked }">
          {{ bankLinkingStore.isBankLinked ? 'Connected' : 'Awaiting link' }}
        </div>
      </header>

      <section class="summary-grid">
        <article class="metric-card accent">
          <span class="metric-label">IOWB balance</span>
          <strong>{{ formatMoney(bankLinkingStore.iowbBalance) }}</strong>
          <small>Ready for transfer</small>
        </article>
        <article class="metric-card">
          <span class="metric-label">Linked banks</span>
          <strong>{{ bankLinkingStore.linkedBanks.length }}</strong>
          <small>{{ bankLinkingStore.linkedBanks.length ? 'Active accounts' : 'No active account' }}</small>
        </article>
        <article class="metric-card">
          <span class="metric-label">Available fiat</span>
          <strong>{{ formatMoney(totalFiatBalance) }}</strong>
          <small>Across connected banks</small>
        </article>
      </section>

      <section class="content-grid">
        <div class="panel bank-panel">
          <div class="panel-header">
            <h2>Connected banks</h2>
            <span>{{ bankLinkingStore.linkedBanks.length }} active</span>
          </div>

          <div v-if="bankLinkingStore.linkedBanks.length" class="bank-list">
            <div v-for="bank in bankLinkingStore.linkedBanks" :key="bank.id" class="bank-row">
              <div class="bank-mark" :style="{ background: bankColor(bank.id) }">{{ bank.name.charAt(0) }}</div>
              <div class="bank-copy">
                <strong>{{ bank.name }}</strong>
                <small>{{ bank.status }}</small>
              </div>
              <div class="bank-balance">{{ formatMoney(Number(bank.balance ?? 0)) }}</div>
            </div>
          </div>

          <div v-else class="empty-state">
            <p>No bank accounts linked yet.</p>
            <small>Connect a real bank to start moving funds into your IOWB account.</small>
          </div>

          <div class="link-grid">
            <button
              v-for="bank in featuredBanks"
              :key="bank.id"
              type="button"
              class="bank-link-card"
              @click="connectBank(bank)"
            >
              <span class="bank-link-name">{{ bank.name }}</span>
              <span class="bank-link-meta">{{ bank.type }}</span>
            </button>
          </div>
        </div>

        <div class="panel transfer-panel">
          <div class="panel-header">
            <h2>Transfer funds</h2>
            <span>{{ transferLabel }}</span>
          </div>

          <div class="segmented-control">
            <button
              type="button"
              :class="{ active: transferForm.direction === 'bank_to_iowb' }"
              @click="transferForm.direction = 'bank_to_iowb'"
            >
              Bank → IOWB
            </button>
            <button
              type="button"
              :class="{ active: transferForm.direction === 'iowb_to_bank' }"
              @click="transferForm.direction = 'iowb_to_bank'"
            >
              IOWB → Bank
            </button>
            <button
              type="button"
              :class="{ active: transferForm.direction === 'bank_to_bank' }"
              @click="transferForm.direction = 'bank_to_bank'"
            >
              Bank → Bank
            </button>
          </div>

          <div class="field-group">
            <label>From</label>
            <select v-model="transferForm.fromAccount">
              <option v-for="account in transferOptions" :key="account.id" :value="account.id">
                {{ account.name }}
              </option>
            </select>
          </div>

          <div class="field-group">
            <label>To</label>
            <select v-model="transferForm.toAccount">
              <option v-for="account in transferOptions" :key="account.id" :value="account.id">
                {{ account.name }}
              </option>
            </select>
          </div>

          <div class="field-group">
            <label>Amount</label>
            <input v-model.number="transferForm.amount" type="number" min="1" step="1" />
          </div>

          <div v-if="error" class="status-box error-box">{{ error }}</div>
          <div v-else-if="bankLinkingStore.bankLinkingSuccess" class="status-box success-box">
            {{ bankLinkingStore.bankLinkingSuccess }}
          </div>

          <button type="button" class="primary-action" @click="executeTransfer">
            Execute transfer
          </button>
        </div>
      </section>

      <section class="panel history-panel">
        <div class="panel-header">
          <h2>Recent transfers</h2>
          <button type="button" class="ghost-button" @click="resetTransferHistory">Clear</button>
        </div>

        <div v-if="bankLinkingStore.transferHistory.length" class="history-list">
          <div v-for="entry in bankLinkingStore.transferHistory" :key="entry.id" class="history-item">
            <div>
              <strong>{{ entry.direction }}</strong>
              <small>{{ new Date(entry.timestamp).toLocaleString() }}</small>
            </div>
            <div class="history-copy">
              <span>{{ entry.from }}</span>
              <span>→</span>
              <span>{{ entry.to }}</span>
            </div>
            <strong class="history-amount">{{ formatMoney(entry.amount) }}</strong>
          </div>
        </div>

        <div v-else class="empty-state compact">
          <p>No transfers yet.</p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useBankLinkingStore } from '@/stores/bankLinking';

const bankLinkingStore = useBankLinkingStore();

const formatMoney = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const featuredBanks = [
  { id: 'navy_federal', name: 'Navy Federal', type: 'Credit union', balance: 3200 },
  { id: 'chase', name: 'Chase', type: 'National bank', balance: 4600 },
  { id: 'bofa', name: 'Bank of America', type: 'National bank', balance: 5200 },
  { id: 'wells', name: 'Wells Fargo', type: 'National bank', balance: 4100 },
  { id: 'citi', name: 'Citi', type: 'Global bank', balance: 3900 },
  { id: 'capital_one', name: 'Capital One', type: 'National bank', balance: 2800 },
];

const error = ref<string | null>(null);
const transferForm = ref({
  direction: 'bank_to_iowb' as 'bank_to_iowb' | 'iowb_to_bank' | 'bank_to_bank',
  fromAccount: '',
  toAccount: '',
  amount: 100,
});

const linkedBankAccounts = computed(() =>
  bankLinkingStore.linkedBanks.map((bank) => ({
    id: bank.id,
    name: bank.name,
    balance: Number(bank.balance ?? 0),
    type: 'Fiat bank',
  }))
);

const transferOptions = computed(() => [
  { id: 'iowb', name: 'IOWB account', type: 'Wallet', balance: bankLinkingStore.iowbBalance },
  ...linkedBankAccounts.value,
]);

const totalFiatBalance = computed(() =>
  linkedBankAccounts.value.reduce((sum, bank) => sum + Number(bank.balance ?? 0), 0)
);

const transferLabel = computed(() => {
  switch (transferForm.value.direction) {
    case 'bank_to_iowb':
      return 'Bank to IOWB';
    case 'iowb_to_bank':
      return 'IOWB to bank';
    default:
      return 'Bank to bank';
  }
});

const bankColor = (id: string) => {
  const palette = ['#67e8f9', '#a78bfa', '#4ade80', '#fbbf24', '#f472b6', '#fb7185'];
  return palette[Math.abs(id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)) % palette.length];
};

const syncTransferDefaults = () => {
  const options = transferOptions.value;
  if (!options.length) {
    transferForm.value.fromAccount = '';
    transferForm.value.toAccount = '';
    return;
  }

  const nonIowb = options.filter((account) => account.id !== 'iowb');
  const bankSource = nonIowb[0]?.id ?? options[0].id;
  const iowbTarget = options.find((account) => account.id === 'iowb')?.id ?? options[0].id;

  if (transferForm.value.direction === 'bank_to_iowb') {
    transferForm.value.fromAccount = bankSource;
    transferForm.value.toAccount = iowbTarget;
    return;
  }

  if (transferForm.value.direction === 'iowb_to_bank') {
    transferForm.value.fromAccount = iowbTarget;
    transferForm.value.toAccount = bankSource;
    return;
  }

  transferForm.value.fromAccount = bankSource;
  transferForm.value.toAccount = nonIowb[1]?.id ?? bankSource;
};

const getAccountById = (accountId: string) => transferOptions.value.find((account) => account.id === accountId);

const connectBank = async (bank: { id: string; name: string; balance?: number; type?: string }) => {
  await bankLinkingStore.initiateBankLink({
    id: bank.id,
    name: bank.name,
    balance: Number(bank.balance ?? 2500),
  });
  syncTransferDefaults();
};

const executeTransfer = () => {
  const fromAccount = getAccountById(transferForm.value.fromAccount);
  const toAccount = getAccountById(transferForm.value.toAccount);
  const amount = Number(transferForm.value.amount);

  if (!fromAccount || !toAccount) {
    error.value = 'Choose both transfer endpoints before sending funds.';
    return;
  }

  if (fromAccount.id === toAccount.id) {
    error.value = 'Choose a different destination to move funds.';
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    error.value = 'Enter a valid transfer amount greater than zero.';
    return;
  }

  if (fromAccount.id === 'iowb' && bankLinkingStore.iowbBalance < amount) {
    error.value = 'The IOWB balance is lower than the requested transfer amount.';
    return;
  }

  const fromBank = bankLinkingStore.linkedBanks.find((bank) => bank.id === fromAccount.id);
  const fromBankBalance = Number(fromBank?.balance ?? 0);
  if (fromBank && fromBankBalance < amount) {
    error.value = `${fromAccount.name} does not have enough available balance to complete the transfer.`;
    return;
  }

  if (fromAccount.id === 'iowb') {
    bankLinkingStore.setIOWBBalance(bankLinkingStore.iowbBalance - amount);
  } else if (fromBank) {
    fromBank.balance = fromBankBalance - amount;
  }

  if (toAccount.id === 'iowb') {
    bankLinkingStore.setIOWBBalance(bankLinkingStore.iowbBalance + amount);
  } else {
    const targetBank = bankLinkingStore.linkedBanks.find((bank) => bank.id === toAccount.id);
    if (targetBank) {
      targetBank.balance = Number(targetBank.balance ?? 0) + amount;
    }
  }

  const entry = {
    id: `transfer_${Date.now()}`,
    direction: transferLabel.value,
    from: fromAccount.name,
    to: toAccount.name,
    amount,
    timestamp: new Date().toISOString(),
  };

  bankLinkingStore.recordTransfer(entry);
  error.value = null;
  bankLinkingStore.setBankLinkingError(null);
  bankLinkingStore.setBankLinkingSuccess(`${entry.from} → ${entry.to} • ${formatMoney(amount)}`);
  transferForm.value.amount = Math.min(amount, 2500);
  syncTransferDefaults();
};

const resetTransferHistory = () => {
  bankLinkingStore.clearTransferHistory();
};

watch(
  () => bankLinkingStore.linkedBanks,
  () => {
    syncTransferDefaults();
  },
  { deep: true }
);

onMounted(() => {
  syncTransferDefaults();
});
</script>

<style scoped>
:global(body) {
  margin: 0;
  background: #020817;
  font-family: Inter, 'Segoe UI', sans-serif;
}

* {
  box-sizing: border-box;
}

button,
select,
input {
  font: inherit;
}

.banking-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.14), transparent 30%),
    linear-gradient(180deg, #020817 0%, #01060d 100%);
  color: #e2f7ff;
  padding: 32px 20px;
}

.banking-shell {
  width: min(1180px, 100%);
  margin: 0 auto;
}

.hero-panel,
.panel,
.metric-card {
  background: rgba(8, 15, 25, 0.86);
  border: 1px solid rgba(125, 211, 252, 0.12);
  box-shadow: 0 22px 50px rgba(11, 19, 32, 0.5);
}

.hero-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 24px;
  padding: 24px 28px;
  margin-bottom: 20px;
}

.eyebrow {
  margin: 0 0 6px;
  color: #7dd3fc;
  font-size: 0.7rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4vw, 3.2rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 130px;
  padding: 0.7rem 1rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.12);
  border: 1px solid rgba(148, 163, 184, 0.25);
  color: #cbd5e1;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.status-pill.active {
  background: rgba(16, 185, 129, 0.14);
  border-color: rgba(52, 211, 153, 0.4);
  color: #a7f3d0;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 20px;
}

.metric-card {
  border-radius: 20px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-card.accent {
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.14), rgba(14, 116, 144, 0.12));
  border-color: rgba(103, 232, 249, 0.28);
}

.metric-label {
  font-size: 0.72rem;
  color: #7dd3fc;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.metric-card strong {
  font-size: clamp(1.5rem, 3vw, 2.2rem);
  letter-spacing: -0.05em;
}

.metric-card small {
  color: rgba(191, 219, 254, 0.75);
}

.content-grid {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.panel {
  border-radius: 24px;
  padding: 22px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.panel-header h2 {
  margin: 0;
  font-size: 1.15rem;
}

.panel-header span {
  color: rgba(125, 211, 252, 0.75);
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.bank-list {
  display: grid;
  gap: 12px;
}

.bank-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 14px 12px;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.bank-mark {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: #03131c;
  font-weight: 800;
}

.bank-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bank-copy strong {
  font-size: 0.96rem;
}

.bank-copy small,
.bank-balance {
  color: rgba(191, 219, 254, 0.74);
}

.bank-balance {
  font-weight: 700;
}

.link-grid {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.bank-link-card {
  border: 1px solid rgba(34, 211, 238, 0.22);
  background: rgba(11, 18, 32, 0.88);
  color: #e0f2fe;
  border-radius: 16px;
  padding: 14px 12px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 6px;
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.bank-link-card:hover {
  transform: translateY(-1px);
  border-color: rgba(103, 232, 249, 0.5);
}

.bank-link-name {
  font-weight: 700;
}

.bank-link-meta {
  font-size: 0.72rem;
  color: rgba(191, 219, 254, 0.7);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.transfer-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.segmented-control {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-radius: 14px;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.15);
}

.segmented-control button {
  border: 0;
  background: transparent;
  color: #cbd5e1;
  padding: 0.85rem 0.5rem;
  cursor: pointer;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.segmented-control button.active {
  background: rgba(34, 211, 238, 0.12);
  color: #a5f3fc;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-group label {
  color: #bae6fd;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.field-group select,
.field-group input {
  width: 100%;
  padding: 0.9rem 0.9rem;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.88);
  color: #f0f9ff;
}

.status-box {
  border-radius: 12px;
  padding: 0.8rem 0.9rem;
  font-size: 0.9rem;
}

.error-box {
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(251, 113, 133, 0.28);
  color: #fecdd3;
}

.success-box {
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.28);
  color: #bbf7d0;
}

.primary-action {
  border: 0;
  border-radius: 14px;
  padding: 0.95rem 1rem;
  background: linear-gradient(135deg, #22d3ee, #2dd4bf);
  color: #04141d;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
}

.history-panel {
  width: 100%;
}

.history-list {
  display: grid;
  gap: 12px;
}

.history-item {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 12px;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 14px;
  padding: 12px 14px;
}

.history-item strong,
.history-copy {
  font-size: 0.9rem;
}

.history-item small {
  display: block;
  margin-top: 4px;
  color: rgba(191, 219, 254, 0.68);
}

.history-copy {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(224, 242, 254, 0.82);
}

.history-amount {
  color: #a7f3d0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 12px;
  border: 1px dashed rgba(125, 211, 252, 0.2);
  border-radius: 14px;
  color: rgba(191, 219, 254, 0.82);
}

.empty-state p,
.empty-state small {
  margin: 0;
}

.empty-state.compact {
  padding: 12px;
}

.ghost-button {
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: transparent;
  color: #dbeafe;
  border-radius: 999px;
  padding: 0.5rem 0.8rem;
  cursor: pointer;
}

@media (max-width: 900px) {
  .summary-grid,
  .content-grid,
  .link-grid {
    grid-template-columns: 1fr;
  }

  .hero-panel {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
  }

  .history-item {
    grid-template-columns: 1fr;
    align-items: flex-start;
  }
}
</style>
