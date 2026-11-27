<template>
  <div class="banking-page">
    <div class="banking-shell">
      <header class="banking-header">
        <p class="eyebrow">{{ feeLabel || 'PAYMENTS' }}</p>
        <h1>{{ heading }}</h1>
        <p class="banking-copy">
          <strong v-if="formattedAmount">{{ formattedAmount }}</strong>
          {{ description }}
        </p>
      </header>

      <section class="banking-card">
        <div class="lookup-banner">
          <span class="lookup-tag">Major banks</span>
          <p>Choose a supported bank to select the account that will be used for this {{ paymentKind }}.</p>
        </div>

        <div v-if="!currentUser" class="web-signin-panel">
          <p class="panel-eyebrow">WEB SIGN-IN</p>
          <h2>Sign in to connect a bank</h2>
          <p class="web-signin-copy">
            Your payment needs an active web account before a secure bank connection can be created.
            Sign in with Google or Apple, then select a linked bank account for this {{ paymentKind }}.
          </p>

          <div class="provider-buttons">
            <button
              type="button"
              class="provider-button google-button"
              :disabled="isWebSignInInProgress"
              @click="continueWithWebProvider('google')"
            >
              <img class="provider-icon" :src="googleIcon" alt="" aria-hidden="true" />
              <span>{{ isWebSignInInProgress ? 'SIGNING IN...' : 'Continue with Google Pay' }}</span>
            </button>
            <button
              type="button"
              class="provider-button apple-button"
              :disabled="isWebSignInInProgress"
              @click="continueWithWebProvider('apple')"
            >
              <img class="provider-icon apple-pay-icon" :src="applePayIcon" alt="" aria-hidden="true" />
              <span>Continue with Apple Pay</span>
            </button>
          </div>

          <div v-if="webSignInError" class="status-box error-box">{{ webSignInError }}</div>
        </div>

        <div v-else class="search-row">
          <label class="field-label" for="bank-search">Find a bank</label>
          <input
            id="bank-search"
            v-model="searchTerm"
            type="text"
            placeholder="Search name, bank code, or UPI support"
            autocomplete="off"
            @input="syncSelectionFromSearch"
          />
          <div v-if="searchTerm.trim() && matchedBankName" class="lookup-hint">
            Matching bank: <strong>{{ matchedBankName }}</strong>
          </div>
        </div>

        <div v-if="error" class="status-box error-box">{{ error }}</div>

        <div v-if="filteredBanks.length" class="bank-grid">
          <button
            v-for="bank in filteredBanks"
            :key="bank.id"
            type="button"
            class="bank-card"
            :class="{ selected: selectedBank?.id === bank.id }"
            @click="openBankPortal(bank)"
          >
            <div class="bank-logo-wrap">
              <img v-if="bank.icon" :src="bank.icon" :alt="`${bank.name} logo`" class="bank-logo" />
            </div>
            <div class="bank-info">
              <div class="bank-name">{{ bank.name }}</div>
              <div class="bank-meta subtle">{{ bank.type }}</div>
              <div class="bank-meta upi-badge" v-if="bank.supportsUpi">UPI enabled</div>
            </div>
          </button>
        </div>

        <div v-else-if="searchTerm.trim()" class="empty-state">
          No matching bank found. Keep typing or use the exact bank name.
        </div>

        <div v-if="selectedBank" class="selected-bank">
          <div>
            <div class="selected-label">Selected bank</div>
            <div class="selected-name">{{ selectedBank.name }}</div>
            <div class="selected-meta">{{ selectedBank.supportsUpi ? 'UPI ready' : 'Portal-ready' }} • choose the account in the bank portal</div>
          </div>

          <div class="selected-actions">
            <button
              class="secondary-button portal-button"
              type="button"
              @click="openBankPortal(selectedBank)"
            >
              Open bank portal
            </button>
            <button
              class="primary-button connect-button"
              type="button"
              :disabled="bankLinkingStore.isBankLinkingInProgress"
              @click="linkSelectedBank"
            >
              {{ bankLinkingStore.isBankLinkingInProgress ? 'CONNECTING...' : actionLabel }}
            </button>
          </div>
        </div>

        <div v-if="bankLinkingStore.bankLinkingError" class="status-box error-box">
          {{ bankLinkingStore.bankLinkingError }}
        </div>
        <div v-else-if="bankLinkingStore.bankLinkingSuccess" class="status-box success-box">
          {{ bankLinkingStore.bankLinkingSuccess }}
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  GoogleAuthProvider,
  OAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';
import { useBankLinkingStore } from '@/stores/bankLinking';
import { auth } from '@/firebase';

type BankOption = {
  id: string;
  name: string;
  aliases: string[];
  type: string;
  icon: string;
  supportsUpi: boolean;
  portalUrl: string;
};

const props = withDefaults(defineProps<{
  heading?: string;
  feeLabel?: string;
  amount?: number | null;
  currency?: string;
  description?: string;
  paymentKind?: string;
  actionLabel?: string;
}>(), {
  heading: 'PAY_FEES_WITH_YOUR_BANK',
  feeLabel: 'BANK PAYMENTS',
  amount: null,
  currency: 'USD',
  description: 'Connect or select a bank account to securely pay network, service, and other applicable fees.',
  paymentKind: 'fee payment',
  actionLabel: 'CONNECT_BANK',
});

const formattedAmount = computed(() => {
  if (props.amount === null || !Number.isFinite(props.amount)) return '';

  return `${new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: props.currency,
  }).format(props.amount)} ${props.currency}`;
});

const bankLinkingStore = useBankLinkingStore();
const googleIcon = new URL('../assets/images/google.png', import.meta.url).href;
const applePayIcon = new URL('../assets/images/apple-pay.svg', import.meta.url).href;
const error = ref<string | null>(null);
const webSignInError = ref<string | null>(null);
const searchTerm = ref('');
const selectedBank = ref<BankOption | null>(null);
const currentUser = ref(auth.currentUser);
const isWebSignInInProgress = ref(false);
const iowbBalance = ref<number>(0);
const transferHistory = ref<Array<{ id: string; direction: string; from: string; to: string; amount: number; timestamp: string }>>([]);
const transferForm = ref({
  direction: 'bank_to_iowb' as 'bank_to_iowb' | 'iowb_to_bank' | 'bank_to_bank',
  fromAccount: '',
  toAccount: '',
  amount: 100,
});

const readPersistedNumber = (key: string, fallback: number) => {
  try {
    const storedValue = localStorage.getItem(key);
    if (storedValue === null) return fallback;
    const parsed = Number(storedValue);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const readPersistedTransferHistory = () => {
  try {
    const storedValue = localStorage.getItem('io_bank_transfer_history');
    if (!storedValue) return [] as Array<{ id: string; direction: string; from: string; to: string; amount: number; timestamp: string }>;
    const parsed = JSON.parse(storedValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as Array<{ id: string; direction: string; from: string; to: string; amount: number; timestamp: string }>;
  }
};

const persistTransferHistory = () => {
  localStorage.setItem('io_bank_transfer_history', JSON.stringify(transferHistory.value));
};

const syncTransferDefaults = () => {
  const options = transferOptions.value;
  if (options.length === 0) {
    transferForm.value.fromAccount = '';
    transferForm.value.toAccount = '';
    return;
  }

  const sourceOptions = options.filter((account) => account.id !== 'iowb');
  const bankSource = sourceOptions[0]?.id ?? options[0].id;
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

  const firstBank = sourceOptions[0]?.id ?? options[0].id;
  const secondBank = sourceOptions[1]?.id ?? firstBank;
  transferForm.value.fromAccount = firstBank;
  transferForm.value.toAccount = secondBank;
};

const linkedBankAccounts = computed(() =>
  bankLinkingStore.linkedBanks.map((bank) => ({
    id: bank.id,
    name: bank.name,
    type: 'Fiat bank',
    balance: Number(bank.balance ?? 0),
  }))
);

const transferOptions = computed(() => [
  { id: 'iowb', name: 'IOWB account', type: 'IOWB wallet', balance: iowbBalance.value },
  ...linkedBankAccounts.value,
]);

const getAccountById = (accountId: string) => transferOptions.value.find((account) => account.id === accountId);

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

  if (fromAccount.id === 'iowb' && iowbBalance.value < amount) {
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
    iowbBalance.value -= amount;
  } else if (fromBank) {
    fromBank.balance = fromBankBalance - amount;
  }

  if (toAccount.id === 'iowb') {
    iowbBalance.value += amount;
  } else {
    const targetBank = bankLinkingStore.linkedBanks.find((bank) => bank.id === toAccount.id);
    if (targetBank) {
      targetBank.balance = Number(targetBank.balance ?? 0) + amount;
    }
  }

  localStorage.setItem('io_iowb_balance', String(iowbBalance.value));

  const transferEntry = {
    id: `transfer_${Date.now()}`,
    direction: transferLabel.value,
    from: fromAccount.name,
    to: toAccount.name,
    amount,
    timestamp: new Date().toISOString(),
  };

  transferHistory.value = [transferEntry, ...transferHistory.value].slice(0, 10);
  persistTransferHistory();
  error.value = null;
  bankLinkingStore.setBankLinkingError(null);
  bankLinkingStore.setBankLinkingSuccess(`${transferEntry.from} → ${transferEntry.to} • ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)}`);
  transferForm.value.amount = Math.min(amount, 2500);
  syncTransferDefaults();
};

const resetTransferHistory = () => {
  transferHistory.value = [];
  persistTransferHistory();
};

onMounted(async () => {
  iowbBalance.value = readPersistedNumber('io_iowb_balance', 2500);
  transferHistory.value = readPersistedTransferHistory();
  syncTransferDefaults();

  onAuthStateChanged(auth, (user) => {
    currentUser.value = user;
    if (user) {
      webSignInError.value = null;
    }
  });

  isWebSignInInProgress.value = true;
  try {
    const result = await getRedirectResult(auth);
    if (result) {
      error.value = 'Sign-in complete. Select a bank to continue.';
    }
  } catch (e: any) {
    webSignInError.value = e?.message || 'Unable to complete Google sign-in after the redirect.';
  } finally {
    isWebSignInInProgress.value = false;
  }
});

const bankIcons = {
  chase: new URL('../assets/banks/chase.svg', import.meta.url).href,
  navy_federal: new URL('../assets/banks/navy_federal.svg', import.meta.url).href,
  bofa: new URL('../assets/banks/bofa.svg', import.meta.url).href,
  wells: new URL('../assets/banks/wells.svg', import.meta.url).href,
  pnc: new URL('../assets/banks/pnc.svg', import.meta.url).href,
  citi: new URL('../assets/banks/citi.svg', import.meta.url).href,
  capital_one: new URL('../assets/banks/capital_one.svg', import.meta.url).href,
  us_bank: new URL('../assets/banks/us_bank.svg', import.meta.url).href,
  td: new URL('../assets/banks/td.svg', import.meta.url).href,
  truist: new URL('../assets/banks/truist.svg', import.meta.url).href,
  fifth_third: new URL('../assets/banks/fifth_third.svg', import.meta.url).href,
  citizens: new URL('../assets/banks/citizens.svg', import.meta.url).href,
  key: new URL('../assets/banks/key.svg', import.meta.url).href,
  m_and_t: new URL('../assets/banks/m_and_t.svg', import.meta.url).href,
  discover: new URL('../assets/banks/discover.svg', import.meta.url).href,
  suntrust: new URL('../assets/banks/suntrust.svg', import.meta.url).href,
  ally: new URL('../assets/banks/ally.svg', import.meta.url).href,
  sofi: new URL('../assets/banks/sofi.svg', import.meta.url).href,
  charles_schwab: new URL('../assets/banks/charles_schwab.svg', import.meta.url).href,
  fidelity: new URL('../assets/banks/fidelity.svg', import.meta.url).href,
  vanguard: new URL('../assets/banks/vanguard.svg', import.meta.url).href,
  first_horizon: new URL('../assets/banks/first_horizon.svg', import.meta.url).href,
  barclays: new URL('../assets/banks/barclays.svg', import.meta.url).href,
  hsbc: new URL('../assets/banks/hsbc.svg', import.meta.url).href,
} as const;

const bankCatalog: BankOption[] = [
  { id: 'sbi', name: 'State Bank of India', aliases: ['sbi', 'state bank of india', 'statebank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.chase, supportsUpi: true, portalUrl: 'https://retail.onlinesbi.sbi/' },
  { id: 'hdfc', name: 'HDFC Bank', aliases: ['hdfc', 'hdfc bank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.bofa, supportsUpi: true, portalUrl: 'https://netbanking.hdfcbank.com/netbanking/' },
  { id: 'icici', name: 'ICICI Bank', aliases: ['icici', 'icici bank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.citi, supportsUpi: true, portalUrl: 'https://infinity.icicibank.com/corp/AuthenticationController?FORMSGROUP_ID__=AuthenticationFG&FORMSPEC_ID__=CMSLogin' },
  { id: 'axis', name: 'Axis Bank', aliases: ['axis', 'axis bank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.truist, supportsUpi: true, portalUrl: 'https://www.axisbank.com/' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', aliases: ['kotak', 'kotak mahindra', 'kotak bank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.us_bank, supportsUpi: true, portalUrl: 'https://www.kotak.com/' },
  { id: 'yes', name: 'YES Bank', aliases: ['yes bank', 'yes', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.discover, supportsUpi: true, portalUrl: 'https://www.yesbank.in/' },
  { id: 'idfc', name: 'IDFC FIRST Bank', aliases: ['idfc', 'idfc first', 'idfc first bank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.fidelity, supportsUpi: true, portalUrl: 'https://www.idfcfirstbank.com/' },
  { id: 'bob', name: 'Bank of Baroda', aliases: ['bank of baroda', 'bob', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.capital_one, supportsUpi: true, portalUrl: 'https://www.bobibanking.com/' },
  { id: 'pnb', name: 'Punjab National Bank', aliases: ['pnb', 'punjab national bank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.wells, supportsUpi: true, portalUrl: 'https://www.pnbindia.in/' },
  { id: 'canara', name: 'Canara Bank', aliases: ['canara', 'canara bank', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.navy_federal, supportsUpi: true, portalUrl: 'https://canarabank.com/' },
  { id: 'union', name: 'Union Bank of India', aliases: ['union', 'union bank', 'union bank of india', 'upi'], type: 'UPI-enabled bank', icon: bankIcons.key, supportsUpi: true, portalUrl: 'https://www.unionbankofindia.co.in/' },
  { id: 'chase', name: 'Chase', aliases: ['chase'], type: 'National bank', icon: bankIcons.chase, supportsUpi: false, portalUrl: 'https://www.chase.com/' },
  { id: 'navy_federal', name: 'Navy Federal', aliases: ['navy federal', 'navy federal credit union', 'navyfed', 'navy fedral', 'navy'], type: 'Credit union', icon: bankIcons.navy_federal, supportsUpi: false, portalUrl: 'https://www.navyfederal.org/' },
  { id: 'bofa', name: 'Bank of America', aliases: ['bank of america', 'bofa'], type: 'National bank', icon: bankIcons.bofa, supportsUpi: false, portalUrl: 'https://secure.bankofamerica.com/' },
  { id: 'wells', name: 'Wells Fargo', aliases: ['wells', 'wells fargo'], type: 'National bank', icon: bankIcons.wells, supportsUpi: false, portalUrl: 'https://www.wellsfargo.com/' },
  { id: 'citi', name: 'Citi', aliases: ['citi', 'citibank', 'citigroup'], type: 'Global bank', icon: bankIcons.citi, supportsUpi: false, portalUrl: 'https://online.citi.com/' },
  { id: 'pnc', name: 'PNC', aliases: ['pnc'], type: 'Regional bank', icon: bankIcons.pnc, supportsUpi: false, portalUrl: 'https://www.pnc.com/' },
  { id: 'capital_one', name: 'Capital One', aliases: ['capital one', 'capitalone'], type: 'National bank', icon: bankIcons.capital_one, supportsUpi: false, portalUrl: 'https://www.capitalone.com/' },
  { id: 'us_bank', name: 'U.S. Bank', aliases: ['us bank', 'usb', 'u s bank'], type: 'Regional bank', icon: bankIcons.us_bank, supportsUpi: false, portalUrl: 'https://www.usbank.com/' },
  { id: 'td', name: 'TD Bank', aliases: ['td', 'td bank'], type: 'Regional bank', icon: bankIcons.td, supportsUpi: false, portalUrl: 'https://www.tdbank.com/' },
  { id: 'fifth_third', name: 'Fifth Third', aliases: ['fifth third'], type: 'Regional bank', icon: bankIcons.fifth_third, supportsUpi: false, portalUrl: 'https://www.53.com/' },
  { id: 'citizens', name: 'Citizens Bank', aliases: ['citizens', 'citizens bank'], type: 'Regional bank', icon: bankIcons.citizens, supportsUpi: false, portalUrl: 'https://www.citizensbank.com/' },
  { id: 'key', name: 'KeyBank', aliases: ['keybank', 'key bank'], type: 'Regional bank', icon: bankIcons.key, supportsUpi: false, portalUrl: 'https://www.key.com/' },
  { id: 'm_and_t', name: 'M&T Bank', aliases: ['m and t', 'm&t', 'm&t bank'], type: 'Regional bank', icon: bankIcons.m_and_t, supportsUpi: false, portalUrl: 'https://www.mtb.com/' },
  { id: 'discover', name: 'Discover Bank', aliases: ['discover', 'discover bank'], type: 'Online bank', icon: bankIcons.discover, supportsUpi: false, portalUrl: 'https://www.discover.com/' },
  { id: 'suntrust', name: 'SunTrust', aliases: ['suntrust', 'sun trust'], type: 'Regional bank', icon: bankIcons.suntrust, supportsUpi: false, portalUrl: 'https://www.suntrust.com/' },
  { id: 'ally', name: 'Ally Bank', aliases: ['ally', 'ally bank'], type: 'Online bank', icon: bankIcons.ally, supportsUpi: false, portalUrl: 'https://www.ally.com/' },
  { id: 'sofi', name: 'SoFi', aliases: ['sofi'], type: 'Online bank', icon: bankIcons.sofi, supportsUpi: false, portalUrl: 'https://www.sofi.com/' },
  { id: 'charles_schwab', name: 'Charles Schwab', aliases: ['charles schwab', 'schwab'], type: 'Brokerage bank', icon: bankIcons.charles_schwab, supportsUpi: false, portalUrl: 'https://www.schwab.com/' },
  { id: 'fidelity', name: 'Fidelity', aliases: ['fidelity'], type: 'Brokerage bank', icon: bankIcons.fidelity, supportsUpi: false, portalUrl: 'https://www.fidelity.com/' },
  { id: 'vanguard', name: 'Vanguard', aliases: ['vanguard'], type: 'Brokerage bank', icon: bankIcons.vanguard, supportsUpi: false, portalUrl: 'https://investor.vanguard.com/' },
  { id: 'first_horizon', name: 'First Horizon', aliases: ['first horizon'], type: 'Regional bank', icon: bankIcons.first_horizon, supportsUpi: false, portalUrl: 'https://www.firsthorizon.com/' },
  { id: 'barclays', name: 'Barclays', aliases: ['barclays'], type: 'International bank', icon: bankIcons.barclays, supportsUpi: false, portalUrl: 'https://www.barclays.co.uk/' },
  { id: 'hsbc', name: 'HSBC', aliases: ['hsbc'], type: 'International bank', icon: bankIcons.hsbc, supportsUpi: false, portalUrl: 'https://www.hsbc.com/' },
];

const bankCatalogById = new Map(bankCatalog.map((bank) => [bank.id, bank]));

const featuredBankIds = [
  'chase',
  'bofa',
  'wells',
  'navy_federal',
  'citi',
  'capital_one',
  'us_bank',
  'pnc',
  'td',
  'hsbc',
  'barclays',
  'sbi',
];

const normalizeSearchText = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();

const fuzzyMatchesBankQuery = (query: string, bank: BankOption) => {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return true;
  }

  const searchableValues = [bank.name, ...bank.aliases].map((value) => normalizeSearchText(value));

  return searchableValues.some((candidate) => {
    if (!candidate) {
      return false;
    }

    const candidateIsSubset = candidate.includes(normalizedQuery) || normalizedQuery.includes(candidate);
    if (candidateIsSubset) {
      return true;
    }

    if (Math.abs(candidate.length - normalizedQuery.length) > 1) {
      return false;
    }

    let candidateIndex = 0;
    let queryIndex = 0;
    let mismatches = 0;

    while (candidateIndex < candidate.length && queryIndex < normalizedQuery.length) {
      if (candidate[candidateIndex] === normalizedQuery[queryIndex]) {
        candidateIndex += 1;
        queryIndex += 1;
        continue;
      }

      mismatches += 1;
      if (candidate.length > normalizedQuery.length) {
        candidateIndex += 1;
      } else if (normalizedQuery.length > candidate.length) {
        queryIndex += 1;
      } else {
        candidateIndex += 1;
        queryIndex += 1;
      }
    }

    const remainingCharacters = (candidate.length - candidateIndex) + (normalizedQuery.length - queryIndex);
    return mismatches <= 1 && remainingCharacters <= 1;
  });
};

const matchedBankName = computed(() => {
  const query = searchTerm.value.trim();
  if (!query) {
    return '';
  }

  const match = bankCatalog.find((bank) => fuzzyMatchesBankQuery(query, bank));

  return match?.name ?? '';
});

const filteredBanks = computed(() => {
  const query = searchTerm.value.trim();

  if (!query) {
    return featuredBankIds
      .map((id) => bankCatalog.find((bank) => bank.id === id))
      .filter((bank): bank is BankOption => Boolean(bank));
  }

  return bankCatalog.filter((bank) => fuzzyMatchesBankQuery(query, bank));
});

const selectBank = (bank: BankOption) => {
  selectedBank.value = bank;
  searchTerm.value = bank.name;
  error.value = null;
};

const openBankPortal = (bank: BankOption) => {
  selectBank(bank);
  if (bank.portalUrl) {
    window.open(bank.portalUrl, '_blank', 'noopener,noreferrer');
  }
};

const syncSelectionFromSearch = () => {
  const query = searchTerm.value.trim();

  if (!query) {
    selectedBank.value = null;
    error.value = null;
    return;
  }

  const matches = bankCatalog.filter((bank) => fuzzyMatchesBankQuery(query, bank));

  if (matches.length === 1) {
    selectedBank.value = matches[0];
    searchTerm.value = matches[0].name;
    error.value = null;
    return;
  }

  selectedBank.value = null;
  error.value = null;
};

const continueWithWebProvider = async (providerType: 'google' | 'apple') => {
  webSignInError.value = null;
  isWebSignInInProgress.value = true;

  const provider =
    providerType === 'google' ? new GoogleAuthProvider() : new OAuthProvider('apple.com');

  try {
    provider.setCustomParameters({
      prompt: providerType === 'google' ? 'select_account' : 'consent',
    });

    await signInWithPopup(auth, provider);

    if (selectedBank.value) {
      await linkSelectedBank();
    } else {
      error.value = 'Bank sign-in complete. Select a bank to continue.';
    }
  } catch (e: any) {
    const isPopupBlocked =
      e?.code === 'auth/popup-blocked' || e?.code === 'auth/cancelled-popup-request';
    if (isPopupBlocked && providerType === 'google') {
      try {
        await signInWithRedirect(auth, provider);
        return;
      } catch (redirectError: any) {
        webSignInError.value =
          redirectError?.message || 'Google sign-in was blocked by the browser and redirect sign-in also failed.';
        return;
      }
    }

    const label = providerType === 'google' ? 'Google' : 'Apple';
    webSignInError.value = e?.message || `${label} sign-in failed.`;
  } finally {
    isWebSignInInProgress.value = false;
  }
};

const linkSelectedBank = async () => {
  if (!selectedBank.value) {
    error.value = 'Select a bank before connecting.';
    return;
  }

  const userId = currentUser.value?.uid ?? auth.currentUser?.uid;
  if (!userId) {
    webSignInError.value = 'You must be signed in before connecting your bank.';
    error.value = 'You must be signed in before connecting your bank.';
    return;
  }

  await bankLinkingStore.initiateBankLink({
    id: selectedBank.value.id,
    name: selectedBank.value.name,
  }, userId);
};
</script>

<style scoped>
.banking-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 35%), linear-gradient(180deg, #020817, #01060d 65%);
  color: #e2f7ff;
  padding: 32px 16px;
}

.banking-shell {
  width: min(920px, 100%);
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  color: #7dd3fc;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: 0.08em;
}

.banking-copy {
  max-width: 640px;
  margin: 0.85rem auto 0;
  font-size: 0.98rem;
  line-height: 1.6;
  color: rgba(224, 242, 254, 0.82);
}

.banking-card {
  background: rgba(8, 15, 25, 0.88);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0 0 28px rgba(34, 211, 238, 0.08);
}

.search-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;
}

.lookup-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 0.8rem 1rem;
  border-radius: 14px;
  background: rgba(15, 118, 110, 0.12);
  border: 1px solid rgba(103, 232, 249, 0.22);
}

.lookup-tag {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.7rem;
  border-radius: 999px;
  background: rgba(110, 231, 183, 0.14);
  color: #a7f3d0;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12rem;
  text-transform: uppercase;
}

.lookup-banner p {
  margin: 0;
  color: rgba(224, 242, 254, 0.86);
  line-height: 1.5;
}

.lookup-hint {
  color: rgba(224, 242, 254, 0.82);
  font-size: 0.86rem;
}

.field-label {
  color: #a5f3fc;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

input {
  width: 100%;
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.9);
  color: #f0f9ff;
  padding: 0.9rem 1rem;
  font: inherit;
}

.web-signin-panel {
  padding: 24px;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.7);
  margin-bottom: 20px;
}

.panel-eyebrow {
  margin: 0 0 8px;
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.web-signin-panel h2 {
  margin: 0 0 10px;
  font-size: clamp(1.5rem, 3vw, 2rem);
}

.web-signin-copy {
  margin: 0 0 18px;
  color: #cbd5e1;
  line-height: 1.6;
}

.provider-buttons {
  display: grid;
  gap: 12px;
}

.provider-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  border: none;
  border-radius: 14px;
  padding: 0.9rem 1rem;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.provider-icon {
  width: 1.5rem;
  height: 1.5rem;
  object-fit: contain;
}

.apple-pay-icon {
  width: 2.25rem;
}

.provider-button:disabled {
  opacity: 0.7;
  cursor: wait;
}

.google-button {
  background: #ffffff;
  color: #1f2937;
  border: 1px solid rgba(148, 163, 184, 0.5);
}

.apple-button {
  background: #0f172a;
  color: white;
  border: 1px solid rgba(148, 163, 184, 0.35);
}

.status-box {
  border-radius: 14px;
  padding: 0.9rem 1rem;
  margin: 16px 0;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.18);
}

.error-box {
  border-color: rgba(248, 113, 113, 0.5);
  color: #fecaca;
}

.success-box {
  border-color: rgba(74, 222, 128, 0.5);
  color: #bbf7d0;
}

.bank-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.bank-card {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  text-align: left;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.18);
  background: rgba(15, 23, 42, 0.72);
  color: #f0f9ff;
  padding: 1rem;
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.bank-card:hover,
.bank-card.selected {
  border-color: rgba(125, 211, 252, 0.8);
  box-shadow: 0 0 0 1px rgba(125, 211, 252, 0.35);
  transform: translateY(-1px);
}

.bank-logo-wrap {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(125, 211, 252, 0.16);
}

.bank-logo {
  width: 28px;
  height: 28px;
  object-fit: contain;
  display: block;
}

.bank-info {
  min-width: 0;
}

.bank-name {
  font-weight: 700;
  margin-bottom: 8px;
}

.bank-meta {
  color: #dbeafe;
  font-size: 0.92rem;
  line-height: 1.5;
}

.subtle {
  color: #94a3b8;
  font-size: 0.8rem;
}

.empty-state {
  margin-top: 18px;
  color: #cbd5e1;
}

.selected-bank {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid rgba(125, 211, 252, 0.18);
}

.selected-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.selected-meta {
  margin-top: 6px;
  color: rgba(191, 219, 254, 0.82);
  font-size: 0.82rem;
}

.selected-label {
  color: #7dd3fc;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.selected-name {
  font-size: 1.2rem;
  font-weight: 800;
}

.primary-button {
  background: linear-gradient(135deg, #67e8f9, #22d3ee);
  color: #02121a;
  font-weight: 800;
  width: 100%;
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  padding: 0.9rem 1rem;
  font: inherit;
}

.secondary-button {
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.9);
  color: #e2f7ff;
  font-weight: 700;
  padding: 0.9rem 1rem;
  cursor: pointer;
}

.portal-button {
  min-width: 180px;
}

.connect-button {
  min-width: 220px;
}

@media (max-width: 640px) {
  .selected-bank {
    flex-direction: column;
    align-items: stretch;
  }

  .selected-actions {
    width: 100%;
  }

  .portal-button,
  .connect-button {
    width: 100%;
  }
}
</style>
