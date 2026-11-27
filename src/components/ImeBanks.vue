<template>
  <section class="ime-banks-admin">
    <header class="ime-banks-header">
      <div>
        <p class="eyebrow">FIAT CONTROL</p>
        <h2>Bank Administration</h2>
      </div>
      <div class="liquidity-pill">
        <span>Available liquidity</span>
        <strong>{{ formatCurrency(totalBalance) }}</strong>
      </div>
    </header>

    <div class="bank-grid">
      <article class="panel">
        <div class="panel-header">
          <p>Add bank account</p>
          <span class="status-chip neutral">ADMIN</span>
        </div>

        <form class="bank-form" @submit.prevent="addBankAccount">
          <label>
            <span>Bank name</span>
            <input v-model.trim="newBank.name" type="text" placeholder="Fidelity Treasury" />
          </label>

          <label>
            <span>Account ID</span>
            <input v-model.trim="newBank.accountId" type="text" placeholder="TR-1009" />
          </label>

          <label>
            <span>Region</span>
            <input v-model.trim="newBank.region" type="text" placeholder="New York" />
          </label>

          <label>
            <span>Routing / rail</span>
            <select v-model="newBank.routing">
              <option value="ACH">ACH</option>
              <option value="WIRE">WIRE</option>
              <option value="SEPA">SEPA</option>
              <option value="SWIFT">SWIFT</option>
            </select>
          </label>

          <label>
            <span>Opening balance</span>
            <input v-model.number="newBank.balance" type="number" min="0" step="100" />
          </label>

          <button type="submit" class="primary-button" :disabled="!canAddBank">
            Add bank account
          </button>
        </form>
      </article>

      <article class="panel">
        <div class="panel-header">
          <p>Route fiat funds</p>
          <span class="status-chip positive">ROUTING</span>
        </div>

        <form class="route-form" @submit.prevent="routeFunds">
          <label>
            <span>From</span>
            <select v-model="routeForm.from">
              <option v-for="bank in banks" :key="bank.id" :value="bank.id">
                {{ bank.name }} ({{ formatCurrency(bank.balance) }})
              </option>
            </select>
          </label>

          <label>
            <span>To</span>
            <select v-model="routeForm.to">
              <option v-for="bank in banks" :key="bank.id" :value="bank.id">
                {{ bank.name }}
              </option>
            </select>
          </label>

          <label>
            <span>Amount</span>
            <input v-model.number="routeForm.amount" type="number" min="0" step="100" />
          </label>

          <button type="submit" class="primary-button" :disabled="!canRouteFunds">
            Route transfer
          </button>
        </form>

        <p v-if="errorMessage" class="message error">{{ errorMessage }}</p>
        <p v-if="successMessage" class="message success">{{ successMessage }}</p>
      </article>
    </div>

    <article class="panel ledger-panel">
      <div class="panel-header">
        <p>Liquidity ledger</p>
        <span class="status-chip neutral">{{ banks.length }} ACCOUNTS</span>
      </div>

      <div class="ledger-list">
        <div v-for="bank in banks" :key="bank.id" class="ledger-row">
          <div class="ledger-main">
            <div>
              <strong>{{ bank.name }}</strong>
              <small>{{ bank.accountId }} · {{ bank.region }}</small>
            </div>
            <span class="route-tag">{{ bank.routing }}</span>
          </div>

          <div class="ledger-balance">
            <span>Balance</span>
            <strong>{{ formatCurrency(bank.balance) }}</strong>
          </div>

          <div class="ledger-status">
            <span class="status-pill" :class="bank.status.toLowerCase()">{{ bank.status }}</span>
          </div>

          <button type="button" class="remove-button" @click="removeBankAccount(bank.id)">
            Remove
          </button>
        </div>
      </div>
    </article>

    <article class="panel audit-panel">
      <div class="panel-header">
        <p>Route audit log</p>
        <span class="status-chip neutral">LIVE</span>
      </div>

      <ul class="audit-log">
        <li v-for="entry in auditLog" :key="entry.id">
          <span class="log-time">{{ entry.time }}</span>
          <span class="log-copy">{{ entry.message }}</span>
        </li>
      </ul>
    </article>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  DEFAULT_BANK_ACCOUNTS,
  DEFAULT_BANK_AUDIT_LOG,
  hydrateBankLedger,
  persistBankLedger,
  type BankAccount,
  type BankAuditEntry,
} from '@/services/bankLedger';

const banks = ref<BankAccount[]>(DEFAULT_BANK_ACCOUNTS);
const errorMessage = ref('');
const successMessage = ref('');
const auditLog = ref<BankAuditEntry[]>(DEFAULT_BANK_AUDIT_LOG);

const normalizeRouteSelection = () => {
  if (banks.value.length === 0) {
    routeForm.value.from = '';
    routeForm.value.to = '';
    return;
  }

  const currentFrom = banks.value.some((bank) => bank.id === routeForm.value.from)
    ? routeForm.value.from
    : banks.value[0].id;

  const nextTarget = banks.value.find((bank) => bank.id !== currentFrom)?.id ?? currentFrom;

  routeForm.value.from = currentFrom;
  routeForm.value.to = banks.value.some((bank) => bank.id === routeForm.value.to) && routeForm.value.to !== currentFrom
    ? routeForm.value.to
    : nextTarget;
};

const newBank = ref({
  name: '',
  accountId: '',
  region: 'United States',
  routing: 'ACH' as BankAccount['routing'],
  balance: 0,
});

const routeForm = ref({
  from: banks.value[0]?.id ?? '',
  to: banks.value[1]?.id ?? banks.value[0]?.id ?? '',
  amount: 15000,
});

onMounted(async () => {
  const hydrated = await hydrateBankLedger();
  banks.value = hydrated.accounts;
  auditLog.value = hydrated.auditLog;
  normalizeRouteSelection();
});

watch(
  banks,
  async (updatedBanks) => {
    normalizeRouteSelection();
    await persistBankLedger(updatedBanks, auditLog.value);
  },
  { deep: true },
);

watch(
  auditLog,
  async (updatedEntries) => {
    await persistBankLedger(banks.value, updatedEntries);
  },
  { deep: true },
);

const totalBalance = computed(() => banks.value.reduce((sum, bank) => sum + bank.balance, 0));

const canAddBank = computed(
  () => !!newBank.value.name.trim() && !!newBank.value.accountId.trim() && Number.isFinite(newBank.value.balance) && newBank.value.balance >= 0,
);

const canRouteFunds = computed(() => {
  const source = banks.value.find((bank) => bank.id === routeForm.value.from);
  const target = banks.value.find((bank) => bank.id === routeForm.value.to);
  const amount = Number(routeForm.value.amount);

  return !!source && !!target && source.id !== target.id && Number.isFinite(amount) && amount > 0 && amount <= source.balance;
});

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

const appendAuditEntry = (message: string) => {
  auditLog.value = [{
    id: Date.now(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    message,
  }, ...auditLog.value].slice(0, 6);
};

const addBankAccount = () => {
  if (!canAddBank.value) {
    errorMessage.value = 'Complete the bank metadata before adding a new account.';
    successMessage.value = '';
    return;
  }

  const account: BankAccount = {
    id: `${newBank.value.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
    name: newBank.value.name.trim(),
    accountId: newBank.value.accountId.trim(),
    region: newBank.value.region.trim() || 'United States',
    routing: newBank.value.routing,
    balance: Number(newBank.value.balance),
    status: 'ACTIVE',
  };

  banks.value = [account, ...banks.value];
  const preferredSource = banks.value[0]?.id ?? account.id;
  const preferredTarget = banks.value.find((bank) => bank.id !== preferredSource)?.id ?? preferredSource;
  routeForm.value.from = preferredSource;
  routeForm.value.to = preferredTarget;

  successMessage.value = `${account.name} was added to the fund-routing ledger.`;
  errorMessage.value = '';
  appendAuditEntry(`New bank account ${account.name} enrolled for fiat operations.`);

  newBank.value = {
    name: '',
    accountId: '',
    region: 'United States',
    routing: 'ACH',
    balance: 0,
  };
};

const removeBankAccount = (bankId: string) => {
  const bank = banks.value.find((item) => item.id === bankId);
  if (!bank) return;

  if (banks.value.length === 1) {
    errorMessage.value = 'At least one treasury account must remain in the admin ledger.';
    successMessage.value = '';
    return;
  }

  banks.value = banks.value.filter((item) => item.id !== bankId);

  const nextFrom = banks.value[0]?.id ?? '';
  const nextTo = banks.value.find((item) => item.id !== nextFrom)?.id ?? nextFrom;
  routeForm.value.from = nextFrom;
  routeForm.value.to = nextTo;

  successMessage.value = `${bank.name} was removed from the admin ledger.`;
  errorMessage.value = '';
  appendAuditEntry(`Bank account ${bank.name} removed from active fiat routing.`);
};

const routeFunds = () => {
  if (!canRouteFunds.value) {
    errorMessage.value = 'Choose a valid source and destination with a transfer amount within the source balance.';
    successMessage.value = '';
    return;
  }

  const source = banks.value.find((bank) => bank.id === routeForm.value.from);
  const target = banks.value.find((bank) => bank.id === routeForm.value.to);
  const amount = Number(routeForm.value.amount);

  if (!source || !target) {
    errorMessage.value = 'Routing requires both a source and destination account.';
    successMessage.value = '';
    return;
  }

  source.balance -= amount;
  target.balance += amount;
  source.status = source.balance <= 0 ? 'HOLD' : 'ACTIVE';
  target.status = 'ACTIVE';

  const summary = `${source.name} routed ${formatCurrency(amount)} to ${target.name}.`;
  successMessage.value = summary;
  errorMessage.value = '';
  routeForm.value.amount = 0;
  appendAuditEntry(summary);
};
</script>

<style scoped>
.ime-banks-admin {
  display: grid;
  gap: 1.5rem;
  color: #edf6ff;
}

.eyebrow {
  margin: 0;
  font-size: 0.7rem;
  letter-spacing: 0.28rem;
  text-transform: uppercase;
  color: #67e8f9;
}

h2 {
  margin: 0.35rem 0 0;
  font-size: clamp(1.8rem, 2.8vw, 2.8rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.ime-banks-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border: 1px solid rgba(103, 232, 249, 0.22);
  border-radius: 20px;
  background: rgba(8, 15, 25, 0.9);
}

.liquidity-pill {
  display: grid;
  text-align: right;
  gap: 0.2rem;
}

.liquidity-pill span {
  font-size: 0.72rem;
  letter-spacing: 0.14rem;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.8);
}

.liquidity-pill strong {
  font-size: 1.4rem;
  color: #a7f3d0;
}

.bank-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.panel {
  padding: 1.25rem;
  border: 1px solid rgba(103, 232, 249, 0.2);
  border-radius: 18px;
  background: rgba(6, 12, 20, 0.9);
  box-shadow: 0 18px 28px rgba(2, 6, 23, 0.25);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.panel-header p {
  margin: 0;
  font-size: 0.72rem;
  letter-spacing: 0.2rem;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.8);
}

.status-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  font-size: 0.63rem;
  letter-spacing: 0.12rem;
  text-transform: uppercase;
  border: 1px solid rgba(148, 163, 184, 0.4);
  color: #dbeafe;
  background: rgba(15, 23, 42, 0.8);
}

.status-chip.positive {
  border-color: rgba(34, 197, 94, 0.45);
  color: #bbf7d0;
}

.status-chip.neutral {
  border-color: rgba(103, 232, 249, 0.38);
  color: #cffafe;
}

.bank-form,
.route-form {
  display: grid;
  gap: 0.9rem;
}

label {
  display: grid;
  gap: 0.42rem;
  font-size: 0.77rem;
  letter-spacing: 0.08rem;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.8);
}

input,
select,
button {
  font: inherit;
}

input,
select {
  width: 100%;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(15, 23, 42, 0.8);
  color: #edf6ff;
}

input::placeholder {
  color: rgba(148, 163, 184, 0.7);
}

.primary-button,
.remove-button {
  border: 0;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.18s ease, opacity 0.18s ease;
}

.primary-button {
  padding: 0.8rem 1rem;
  font-size: 0.78rem;
  letter-spacing: 0.14rem;
  text-transform: uppercase;
  font-weight: 700;
  color: #04131d;
  background: linear-gradient(135deg, #67e8f9, #a7f3d0);
}

.primary-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.primary-button:hover:not(:disabled),
.remove-button:hover {
  transform: translateY(-1px);
}

.message {
  margin: 0.8rem 0 0;
  padding: 0.7rem 0.9rem;
  border-radius: 10px;
  font-size: 0.78rem;
}

.message.error {
  background: rgba(127, 29, 29, 0.28);
  border: 1px solid rgba(248, 113, 113, 0.45);
  color: #fecaca;
}

.message.success {
  background: rgba(21, 128, 61, 0.22);
  border: 1px solid rgba(74, 222, 128, 0.45);
  color: #dcfce7;
}

.ledger-panel,
.audit-panel {
  padding: 1.25rem;
}

.ledger-list,
.audit-log {
  display: grid;
  gap: 0.85rem;
}

.ledger-row {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) auto auto auto;
  align-items: center;
  gap: 0.8rem;
  padding: 0.9rem 0.8rem;
  border: 1px solid rgba(125, 211, 252, 0.16);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.65);
}

.ledger-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
}

.ledger-main strong,
.ledger-balance strong {
  display: block;
}

.ledger-main small {
  display: block;
  margin-top: 0.2rem;
  color: rgba(191, 219, 254, 0.72);
}

.route-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.3rem 0.55rem;
  border-radius: 999px;
  border: 1px solid rgba(167, 243, 208, 0.32);
  background: rgba(5, 46, 22, 0.3);
  color: #bbf7d0;
  font-size: 0.62rem;
  letter-spacing: 0.08rem;
  text-transform: uppercase;
}

.ledger-balance {
  text-align: right;
}

.ledger-balance span {
  display: block;
  font-size: 0.7rem;
  letter-spacing: 0.14rem;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.72);
}

.ledger-status {
  display: flex;
  justify-content: center;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 90px;
  padding: 0.38rem 0.65rem;
  border-radius: 999px;
  font-size: 0.62rem;
  letter-spacing: 0.12rem;
  text-transform: uppercase;
}

.status-pill.active {
  background: rgba(21, 128, 61, 0.18);
  border: 1px solid rgba(74, 222, 128, 0.45);
  color: #bbf7d0;
}

.status-pill.pending {
  background: rgba(146, 64, 14, 0.18);
  border: 1px solid rgba(251, 191, 36, 0.4);
  color: #fde68a;
}

.status-pill.hold {
  background: rgba(127, 29, 29, 0.22);
  border: 1px solid rgba(248, 113, 113, 0.42);
  color: #fecaca;
}

.remove-button {
  padding: 0.7rem 0.8rem;
  font-size: 0.72rem;
  letter-spacing: 0.12rem;
  text-transform: uppercase;
  color: #fca5a5;
  background: rgba(127, 29, 29, 0.18);
  border: 1px solid rgba(248, 113, 113, 0.25);
}

.audit-log {
  margin: 0;
  padding: 0;
  list-style: none;
}

.audit-log li {
  display: flex;
  gap: 0.8rem;
  align-items: baseline;
  padding: 0.7rem 0.8rem;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.log-time {
  color: #67e8f9;
  font-size: 0.7rem;
  letter-spacing: 0.12rem;
  text-transform: uppercase;
}

.log-copy {
  color: rgba(226, 232, 240, 0.9);
  font-size: 0.82rem;
}

@media (max-width: 900px) {
  .bank-grid {
    grid-template-columns: 1fr;
  }

  .ledger-row {
    grid-template-columns: 1fr;
    text-align: left;
  }

  .ledger-balance {
    text-align: left;
  }

  .ime-banks-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
