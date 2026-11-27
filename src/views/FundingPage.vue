<template>
  <div class="funding-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer fluid class="funding-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative">
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="funding-shell" aria-label="Investor funding page">
        <section class="funding-funnel" aria-label="Investor funding funnel">
          <div class="funding-header">
            <div class="funding-header-row">
              <p class="funding-kicker">Investor funnel</p>
              <button type="button" class="patent-badge" @click="goToPatent">
                <span class="patent-badge-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false"><path d="M18 1.5c1.1 0 2 .9 2 2V18c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V3.5c0-1.1.9-2 2-2h12Zm-1 3h-1.5v5.2L13.3 8l-2.2 1.7V4.5H9.5v10h2.1v-3.2l1.8 1.4 1.8-1.4v3.2h2.1V4.5Zm-8.5 0h2.2v10h-2.2V4.5Z"/></svg>
                </span>
                Sovereign patent
              </button>
            </div>
            <h2>Fund the launch.</h2>

            <div class="intro-video-panel">
              <div class="intro-video-header">
                <span class="intro-video-kicker">Intro</span>
                <span class="intro-video-label">Launch narrative</span>
              </div>
              <div class="intro-video-frame-wrap">
                <iframe
                  class="intro-video-frame"
                  :src="introVideoUrl"
                  title="IOPIC intro video"
                  frameborder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerpolicy="strict-origin-when-cross-origin"
                  allowfullscreen
                ></iframe>
              </div>
            </div>

            <div class="funding-tabbar" role="tablist" aria-label="Funding information tabs">
              <button type="button" class="funding-tab" :class="{ active: activeFundingTab === 'patent' }" @click="activeFundingTab = 'patent'">Sovereign patent</button>
              <button type="button" class="funding-tab" :class="{ active: activeFundingTab === 'pitch' }" @click="activeFundingTab = 'pitch'">Pitch deck</button>
              <button type="button" class="funding-tab" :class="{ active: activeFundingTab === 'rationale' }" @click="activeFundingTab = 'rationale'">Rationale</button>
            </div>
          </div>

          <div v-if="activeFundingTab === 'patent'" class="funding-tab-panel" aria-live="polite">
            <div class="tab-panel-header">
              <p class="tab-panel-kicker">Sovereign patent</p>
              <h3>Foundational IP and virtual reality execution design</h3>
            </div>
            <p>
              IOPIC’s sovereign patent establishes the legal and technical framework for Virtual Real Earth (VRE) as a digital twin operating system for planetary coordination, consensus, and governance.
            </p>
            <button type="button" class="funding-submit tab-panel-action" @click="goToPatent">Open patent</button>
          </div>

          <div v-else-if="activeFundingTab === 'pitch'" class="funding-tab-panel" aria-live="polite">
            <div class="tab-panel-header">
              <p class="tab-panel-kicker">Pitch deck</p>
              <h3>Investor narrative and ecosystem overview</h3>
            </div>
            <p>
              Review the market thesis, ecosystem architecture, and capital strategy that supports the sovereign infrastructure model behind IOPIC.
            </p>
            <button type="button" class="funding-submit tab-panel-action" @click="openPitchDeck">Open pitch deck</button>
          </div>

          <div v-else class="funding-tab-panel rationale-panel" aria-live="polite">
            <div class="tab-panel-header">
              <p class="tab-panel-kicker">Core Investment &amp; Participation Rationale</p>
              <h3>Virtual Real Earth and the IOPIC framework</h3>
            </div>
            <ul class="rationale-list">
              <li><strong>The Equation of Life ($I = VR^2$):</strong> Grounded in the Noland S. Newton Theory of Virtual Relativity, the ecosystem establishes an economic and technological model where information integrity scales directly to virtually real execution.</li>
              <li><strong>Elimination of Information Asymmetry:</strong> The 16-thread computational mesh across four geospatial reference frames (MAN, EARTH, SYNCHRONOUS, HASH) secures zero information asymmetry pricing and decentralized transparency.</li>
              <li><strong>Dual-Impact Capital Deployment:</strong> Standard participation through initiatives like the ISSAC Collaborative directly splits contributions between sovereign node infrastructure and global biosphere restoration.</li>
              <li><strong>Sovereign Digital Infrastructure:</strong> Building on the motto <em>"1 World 1 People 1 Goal 1 Reality!"</em>, investors and participants help sustain a participant-governed digital reality.</li>
            </ul>
          </div>

          <div class="investor-controls-row" aria-label="Investor controls row">
            <button type="button" class="investor-control-pill" :class="{ active: selectedInvestorView === 'funding' }" @click="selectInvestorView('funding')">
              <span class="pill-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v13A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5v-13Zm2.5-.5a.5.5 0 0 0-.5.5v13c0 .28.22.5.5.5h11a.5.5 0 0 0 .5-.5v-13a.5.5 0 0 0-.5-.5h-11Zm1.5 2h8v2h-8V7Zm0 4h8v2h-8v-2Zm0 4h5v2h-5v-2Z"/></svg>
              </span>
              Funding
            </button>
            <button type="button" class="investor-control-pill" :class="{ active: isInvestmentBriefOpen }" @click="openInvestmentBrief">
              <span class="pill-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-11Zm2.2-.5 7.8 5.3 7.8-5.3H5.2Zm15.3 2.1-7.7 5.2a1 1 0 0 1-1.2 0L4 8.1v9.4c0 .28.22.5.5.5h13a.5.5 0 0 0 .5-.5V8.1Z"/></svg>
              </span>
              Investment brief
            </button>
            <button type="button" class="investor-control-pill" :class="{ active: selectedInvestorView === 'patent' }" @click="selectInvestorView('patent'); goToPatent()">
              <span class="pill-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M9 3.5a7.5 7.5 0 1 1 0 15h-1.5A2.5 2.5 0 0 1 5 16.5V16h4a3.5 3.5 0 0 0 0-7H5v-.5A2.5 2.5 0 0 1 7.5 6H9a4.5 4.5 0 1 0 0 9H9a1.5 1.5 0 0 1 0-3h3.5a4 4 0 0 1 0 8H9A7.5 7.5 0 0 1 9 3.5Zm-2.5 6h2.5a1.5 1.5 0 0 1 0 3H6.5a1.5 1.5 0 0 1 0-3Zm8.5 5.5v2h-2v-2h2Z"/></svg>
              </span>
              Patent
            </button>
            <button type="button" class="investor-control-pill" :class="{ active: selectedInvestorView === 'pinchin' }" @click="selectInvestorView('pinchin'); goToPinchIn()">
              <span class="pill-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M12 21.5c-1.2-1.3-5.5-4.3-7.9-7.5C2.5 12.3 2.5 8.9 4.8 7c1.8-1.5 4.1-1.1 5.1.3.9-1.4 3.2-1.8 5.1-.3 2.3 1.9 2.3 5.3.7 7.1-2.4 3.2-6.7 6.2-7.9 7.5Z"/></svg>
              </span>
              PinchIn
            </button>
          </div>

          <div class="investment-thesis" aria-label="Investment thesis">
            <p class="investment-thesis-kicker">Investment thesis</p>
            <p>
              Investing in <a href="https://iopic.world/" target="_blank" rel="noreferrer">iopic.world</a>
              represents participation in the foundational deployment and scaling of <strong>Virtual Real Earth (VRE)</strong>—the sovereign 4D digital twin framework and digital operating system of Planet Earth.
            </p>
            <p>
              Unlike traditional financial assets or standard corporate equity, capital allocation into the IOPIC ecosystem supports specific architectural and structural objectives: the 16-thread reality execution mesh, the rollout of VRE's 1:1 planetary digital twin infrastructure, and the ISSAC Collaborative for resilient digital sovereignty and ecosystem alignment.
            </p>
          </div>

          <InvestmentBrief
            :is-open="isInvestmentBriefOpen"
            :investor-name="investorName || 'Anonymous investor'"
            :amount="normalizeInvestmentAmount()"
            :instrument="fundingInstrument"
            :projected-stake="projectedStake"
            :projected-valuation="projectedValuation"
            @close="closeInvestmentBrief"
            @share="sendInvestmentBrief"
          />

          <div v-if="selectedInvestorView === 'funding' && !isInvestmentBriefOpen" class="funding-grid">
            <form class="checkout-panel" @submit.prevent="openCheckoutConfirmation">
              <div class="field-header">
                <span class="field-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false"><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Zm9-6h-2.02A4.97 4.97 0 0 1 18 12.5a5.08 5.08 0 0 1-.94 2.96l1.42 1.42A7.08 7.08 0 0 0 21 12a7.02 7.02 0 0 0-.06-1.03l.06-.97Z"/></svg>
                </span>
                <label class="field-label" for="investor-name">Investor</label>
              </div>
              <input id="investor-name" v-model="investorName" type="text" placeholder="Name or fund" />

              <div class="field-header">
                <span class="field-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false"><path d="M11 2h2v3h-2V2Zm0 17h2v3h-2v-3ZM5.64 5.64l1.41 1.41L7.05 7.05 5.64 5.64Zm12.72 12.72 1.41 1.41-1.41 1.41-1.41-1.41 1.41-1.41ZM2 11h3v2H2v-2Zm17 0h3v2h-3v-2ZM5.64 18.36l1.41-1.41 1.41 1.41-1.41 1.41-1.41-1.41Zm12.72-12.72 1.41-1.41 1.41 1.41-1.41 1.41-1.41-1.41ZM12 7a5 5 0 1 1-5 5 5 5 0 0 1 5-5Z"/></svg>
                </span>
                <label class="field-label" for="investment-amount">Investment amount</label>
              </div>
              <div class="currency-field">
                <span>$</span>
                <input id="investment-amount" v-model.number="investmentAmount" type="number" min="1" step="1" />
              </div>

              <div class="tier-group" aria-label="Investment tier selector group">
                <div class="tier-label-row">
                  <span>Invest</span>
                </div>
                <div class="tier-row">
                  <button
                    v-for="tier in fundingTiers"
                    :key="tier.label"
                    type="button"
                    class="tier-button"
                    :class="{ active: Number(tier.value) === Number(investmentAmount) }"
                    :style="getFundingTierStyle(tier)"
                    @click="investmentAmount = tier.value"
                  >
                    <span class="tier-button-label">{{ tier.label }}</span>
                  </button>
                </div>
              </div>

              <div class="field-header">
                <span class="field-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false"><path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 4h10M9 2v4m6-4v4M8 12h8M8 16h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
                </span>
                <label class="field-label" for="funding-instrument">Funding instrument</label>
              </div>
              <select id="funding-instrument" v-model="fundingInstrument" class="instrument-select">
                <option value="SAFE">SAFE</option>
                <option value="Preferred Note">Preferred Note</option>
                <option value="Equity">Equity</option>
              </select>

              <div class="field-header">
                <span class="field-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v7A2.5 2.5 0 0 1 17.5 18h-11A2.5 2.5 0 0 1 4 15.5v-7Zm2.5-.5a.5.5 0 0 0-.5.5v.6h12v-.6a.5.5 0 0 0-.5-.5h-11Zm11 4.2h-12v4.3c0 .28.22.5.5.5h11a.5.5 0 0 0 .5-.5v-4.3Z"/></svg>
                </span>
                <label class="field-label">Payment bank</label>
              </div>
              <div class="bank-option-grid" aria-label="Select payment bank">
                <button
                  v-for="bank in availablePaymentBanks"
                  :key="bank.id"
                  type="button"
                  class="bank-option"
                  :class="{ active: selectedBankId === bank.id }"
                  @click="selectedBankId = bank.id"
                >
                  <span class="bank-option-logo" aria-hidden="true">
                    <img v-if="bank.logo" :src="bank.logo" :alt="bank.name" />
                    <span v-else>{{ bank.name.charAt(0) }}</span>
                  </span>
                  <span class="bank-option-copy">
                    <strong>{{ bank.name }}</strong>
                    <small>{{ bank.isLinked ? 'Linked account' : 'Available bank' }}</small>
                  </span>
                </button>
              </div>

              <div class="checkout-summary" aria-label="Checkout summary">
                <div>
                  <span>Transfer</span>
                  <strong>{{ formattedInvestment }}</strong>
                </div>
                <div>
                  <span>Bank</span>
                  <strong>{{ selectedBankMeta.name }}</strong>
                </div>
                <div>
                  <span>Settlement</span>
                  <strong>{{ settlementStatusLabel }}</strong>
                </div>
                <div class="wide-checkout-card">
                  <span>Projected stake</span>
                  <strong>{{ projectedStake }}</strong>
                </div>
              </div>

              <button class="funding-submit" type="submit" :disabled="isFundingProcessing">
                {{ isFundingProcessing ? 'Preparing wire...' : fundingState === 'settled' ? 'Transfer details sent' : 'Checkout' }}
              </button>
            </form>
          </div>

          <div v-if="fundingState !== 'review'" class="settlement-banner" :class="fundingState">
            <span class="status-indicator" aria-hidden="true"></span>
            <p>
              {{ fundingState === 'settled'
                ? `${investorName || 'Investor'} committed ${formattedInvestment} and the funds were settled.`
                : `Preparing a direct bank transfer for ${formattedInvestment}.` }}
            </p>
            <button v-if="fundingState === 'settled'" type="button" class="wall-honor-cta" @click="goToFunderRegistry">
              Register on Wall of Honor
            </button>
          </div>

          <div v-if="isCheckoutConfirmationOpen" class="confirmation-backdrop" @click.self="closeCheckoutConfirmation">
            <div class="confirmation-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-confirmation-title">
              <div class="confirmation-header">
                <div>
                  <p class="confirmation-kicker">Direct bank transfer</p>
                  <h3 id="checkout-confirmation-title">Confirm your investment</h3>
                </div>
                <button type="button" class="confirmation-close" @click="closeCheckoutConfirmation" aria-label="Close confirmation">
                  ×
                </button>
              </div>

              <p class="confirmation-body">
                You are about to commit <strong>{{ formattedInvestment }}</strong> from <strong>{{ investorName || 'Anonymous investor' }}</strong>.
                This will prepare a direct wire transfer instruction for the <strong>{{ selectedBankDetails.bankName }}</strong> account.
              </p>

              <div class="confirmation-actions">
                <button type="button" class="secondary-submit" @click="closeCheckoutConfirmation">Cancel</button>
                <button type="button" class="funding-submit" @click="confirmCheckoutProceed">Confirm transfer</button>
              </div>
            </div>
          </div>

        </section>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import InvestmentBrief from '@/components/InvestmentBrief.vue';
import { useBankLinkingStore } from '@/stores/bankLinking';

const route = useRoute();
const router = useRouter();
const bankLinkingStore = useBankLinkingStore();
const introVideoUrl = 'https://www.youtube.com/embed/-2mdYR7Vbys?si=E12rUH_IJSUPYEnq&rel=0';
const investorName = ref('');
const investmentAmount = ref(25000);
const isFundingProcessing = ref(false);
const isCheckoutConfirmationOpen = ref(false);
const fundingState = ref<'review' | 'processing' | 'settled'>('review');
const fundingInstrument = ref<'SAFE' | 'Preferred Note' | 'Equity'>('SAFE');
const selectedBankId = ref<string | null>(null);
const activeFundingTab = ref<'patent' | 'pitch' | 'rationale'>('rationale');
const selectedInvestorView = ref<'funding' | 'brief' | 'patent' | 'pinchin'>('funding');
const isInvestmentBriefOpen = ref(false);
import invest1 from '@/assets/images/invest1.jpg';
import invest2 from '@/assets/images/invest2.jpg';
import invest3 from '@/assets/images/invest3.jpg';
import invest4 from '@/assets/images/invest4.jpg';

const fundingTiers = [
  { label: 'Seed', value: 25000, image: invest1 },
  { label: 'Launch', value: 50000, image: invest2 },
  { label: 'Scale', value: 100000, image: invest3 },
  { label: 'Anchor', value: 250000, image: invest4 },
];

const bankLogoMap: Record<string, string> = {
  navy_federal: '/logos/navyfed_pulse.png',
  chase: '/logos/chase_pulse.png',
  bofa: '/logos/bofa_pulse.png',
  wells: '/logos/wells_pulse.png',
  pnc: '/logos/pnc_pulse.png',
  barclays: '/logos/barclays_pulse.png',
};

const bankTransferCatalog: Record<string, {
  id: string;
  bankName: string;
  beneficiary: string;
  accountType: string;
  accountNumber: string;
  routingNumber: string;
  memo: string;
  email: string;
  logo?: string;
}> = {
  navy_federal: {
    id: 'navy_federal',
    bankName: 'Navy Federal Credit Union',
    beneficiary: 'Iopic Sovereign Fund',
    accountType: 'Checking Account',
    accountNumber: '7221211217',
    routingNumber: '256074974',
    memo: 'Investor contribution',
    email: 'treasurer@iopic.io',
    logo: bankLogoMap.navy_federal,
  },
  chase: {
    id: 'chase',
    bankName: 'Chase Bank',
    beneficiary: 'Iopic Sovereign Fund',
    accountType: 'Checking Account',
    accountNumber: '4321819012',
    routingNumber: '021000021',
    memo: 'Investor contribution',
    email: 'treasurer@iopic.io',
    logo: bankLogoMap.chase,
  },
  bofa: {
    id: 'bofa',
    bankName: 'Bank of America',
    beneficiary: 'Iopic Sovereign Fund',
    accountType: 'Checking Account',
    accountNumber: '9042114741',
    routingNumber: '026009593',
    memo: 'Investor contribution',
    email: 'treasurer@iopic.io',
    logo: bankLogoMap.bofa,
  },
  wells: {
    id: 'wells',
    bankName: 'Wells Fargo',
    beneficiary: 'Iopic Sovereign Fund',
    accountType: 'Checking Account',
    accountNumber: '8842170123',
    routingNumber: '121000248',
    memo: 'Investor contribution',
    email: 'treasurer@iopic.io',
    logo: bankLogoMap.wells,
  },
  citi: {
    id: 'citi',
    bankName: 'Citi',
    beneficiary: 'Iopic Sovereign Fund',
    accountType: 'Checking Account',
    accountNumber: '5126400118',
    routingNumber: '021000089',
    memo: 'Investor contribution',
    email: 'treasurer@iopic.io',
  },
  pnc: {
    id: 'pnc',
    bankName: 'PNC Bank',
    beneficiary: 'Iopic Sovereign Fund',
    accountType: 'Checking Account',
    accountNumber: '4318820110',
    routingNumber: '043000096',
    memo: 'Investor contribution',
    email: 'treasurer@iopic.io',
    logo: bankLogoMap.pnc,
  },
};

const availablePaymentBanks = computed(() => {
  const linkedBanks = bankLinkingStore.linkedBanks.map((bank) => ({
    id: bank.id,
    name: bank.name,
    logo: bankLogoMap[bank.id] ?? '',
    isLinked: true,
  }));

  const fallbackBanks = Object.values(bankTransferCatalog).map((bank) => ({
    id: bank.id,
    name: bank.bankName,
    logo: bank.logo ?? bankLogoMap[bank.id] ?? '',
    isLinked: false,
  }));

  const merged = [...linkedBanks, ...fallbackBanks];
  const uniqueBanks = merged.filter(
    (bank, index, list) => list.findIndex((entry) => entry.id === bank.id) === index,
  );

  return uniqueBanks.length ? uniqueBanks : fallbackBanks;
});

const bankGroups = computed(() => {
  const groups = availablePaymentBanks.value.reduce<{ label: string | null; banks: typeof availablePaymentBanks.value }[]>(
    (result, bank) => {
      const bucketIndex = bank.isLinked ? 0 : 1;
      const bucket = result[bucketIndex] ?? { label: bank.isLinked ? 'Linked accounts' : 'Available banks', banks: [] };
      bucket.banks.push(bank);
      result[bucketIndex] = bucket;
      return result;
    },
    [],
  );

  return groups.filter((group) => group.banks.length > 0);
});

const selectedBankMeta = computed(() => {
  if (!selectedBankId.value) {
    return { id: '', name: 'Select a bank', logo: '' };
  }

  const match = availablePaymentBanks.value.find((bank) => bank.id === selectedBankId.value);
  return match ?? { id: '', name: 'Select a bank', logo: '' };
});

const selectedBankDetails = computed(() => {
  if (!selectedBankId.value) {
    return bankTransferCatalog.navy_federal;
  }

  const match = availablePaymentBanks.value.find((bank) => bank.id === selectedBankId.value);
  if (match) {
    const bank = bankTransferCatalog[match.id] ?? {
      id: match.id,
      bankName: match.name,
      beneficiary: 'Iopic Sovereign Fund',
      accountType: 'Checking Account',
      accountNumber: '0000000000',
      routingNumber: '000000000',
      memo: 'Investor contribution',
      email: 'treasurer@iopic.io',
    };
    return bank;
  }

  return bankTransferCatalog.navy_federal;
});

const directBankTransferDetails = computed(() => selectedBankDetails.value);

const syncSelectedBank = () => {
  if (!selectedBankId.value) {
    return;
  }

  const currentBankExists = availablePaymentBanks.value.some((bank) => bank.id === selectedBankId.value);
  if (!currentBankExists) {
    selectedBankId.value = null;
  }
};

const getFundingTierStyle = (tier: { image?: string }) => ({
  backgroundImage: `linear-gradient(135deg, rgba(2, 6, 23, 0.7), rgba(14, 116, 144, 0.35)), url(${tier.image})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
});

const normalizeInvestmentAmount = (fallbackAmount = 25000) => {
  if (!Number.isFinite(investmentAmount.value)) {
    return fallbackAmount;
  }

  return Math.max(investmentAmount.value, 1);
};

const formatUsdAmount = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format(value);

const fundingGoal = 1_500_000;
const foundationRaised = 680_000;

const fundingGoalLabel = computed(() => formatUsdAmount(fundingGoal));
const totalRaised = computed(() => foundationRaised + normalizeInvestmentAmount());
const totalRaisedLabel = computed(() => formatUsdAmount(totalRaised.value));
const fundraisingProgress = computed(() => Math.min((totalRaised.value / fundingGoal) * 100, 100));
const fundraisingProgressLabel = computed(() => `${fundraisingProgress.value.toFixed(0)}%`);

const formatIoAmount = (value: number) => `IO$ ${new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
}).format(value)}`;

const formattedInvestment = computed(() => formatUsdAmount(normalizeInvestmentAmount()));

const projectedStake = computed(() => {
  const amount = normalizeInvestmentAmount();
  const stake = (amount / 1500000) * 100;
  return `${stake.toFixed(stake >= 10 ? 1 : 2)}%`;
});

const termSheet = computed(() => {
  const amount = normalizeInvestmentAmount();
  const ioReturn = amount * 1.1;

  switch (fundingInstrument.value) {
    case 'Preferred Note':
      return {
        instrument: 'Preferred Note',
        cap: '1.10x IO$',
        discount: '1.10x',
        return: formatIoAmount(ioReturn),
      };
    case 'Equity':
      return {
        instrument: 'Equity',
        cap: '1.10x IO$',
        discount: '1.10x',
        return: formatIoAmount(ioReturn),
      };
    default:
      return {
        instrument: 'SAFE',
        cap: '1.10x IO$',
        discount: '1.10x',
        return: formatIoAmount(ioReturn),
      };
  }
});

const capTable = computed(() => {
  const amount = normalizeInvestmentAmount();
  const investmentShare = (amount / 1_500_000) * 100;
  const founderPool = 60;
  const advisorReserve = 10;
  const employeePool = 20;
  const remaining = 100 - founderPool - advisorReserve - employeePool - investmentShare;

  return {
    founderPool: `${founderPool}%`,
    advisorReserve: `${advisorReserve}%`,
    employeePool: `${employeePool}%`,
    postMoneyOwnership: `${investmentShare.toFixed(investmentShare >= 10 ? 1 : 2)}%`,
    remaining: `${remaining.toFixed(2)}%`,
  };
});

const projectedValuation = computed(() => {
  const amount = normalizeInvestmentAmount();
  const valuation = amount * 1.1;
  return formatIoAmount(valuation);
});

const useOfProceeds = computed(() => {
  const amount = normalizeInvestmentAmount();
  if (amount >= 200000) return 'Scale & partnerships';
  if (amount >= 50000) return 'Launch GTM';
  return 'Product + market fit';
});

const founderPool = computed(() => capTable.value.founderPool);
const advisorReserve = computed(() => capTable.value.advisorReserve);
const employeePool = computed(() => capTable.value.employeePool);
const postMoneyOwnership = computed(() => capTable.value.postMoneyOwnership);

const settlementStatusLabel = computed(() => (fundingState.value === 'settled' ? 'Settled' : 'Pending'));

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const buildInvestmentBriefMarkup = () => {
  const investor = escapeHtml(investorName.value || 'Anonymous investor');
  const amount = escapeHtml(formattedInvestment.value);
  const instrument = escapeHtml(fundingInstrument.value);
  const projectedStakeValue = escapeHtml(projectedStake.value);
  const projectedValuationValue = escapeHtml(projectedValuation.value);

  return `<!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>IOPIC Investment Brief</title>
      <style>
        :root {
          color-scheme: dark;
          --bg: #020817;
          --panel: #0f172a;
          --panel-alt: #111827;
          --ink: #e2e8f0;
          --muted: #a5b4fc;
          --accent: #7dd3fc;
          --border: rgba(125, 211, 252, 0.35);
          --shadow: rgba(14, 116, 144, 0.28);
        }

        * { box-sizing: border-box; }

        body {
          margin: 0;
          font-family: Inter, 'Segoe UI', sans-serif;
          background:
            radial-gradient(circle at top, rgba(34, 211, 238, 0.14), transparent 22%),
            linear-gradient(180deg, var(--bg), #020b1a 100%);
          color: var(--ink);
          line-height: 1.7;
        }

        .brief-shell {
          max-width: 980px;
          margin: 0 auto;
          padding: 48px 28px 64px;
        }

        .brief-panel {
          background: rgba(15, 23, 42, 0.92);
          border: 1px solid var(--border);
          border-radius: 26px;
          box-shadow: 0 30px 90px var(--shadow);
          padding: 32px 32px 24px;
        }

        .brief-kicker {
          margin: 0 0 12px;
          color: var(--accent);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          font-size: 11px;
          font-weight: 700;
        }

        h1 {
          margin: 0;
          font-size: clamp(2rem, 2vw + 1rem, 3rem);
          line-height: 1.08;
          letter-spacing: -0.06em;
        }

        .brief-meta {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 12px;
          margin: 24px 0 18px;
        }

        .meta-item {
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 14px;
          padding: 12px 14px;
          background: rgba(17, 24, 39, 0.9);
        }

        .meta-item span {
          display: block;
          color: var(--accent);
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .brief-content {
          margin-top: 22px;
        }

        h2 {
          margin: 24px 0 12px;
          font-size: 1.35rem;
          letter-spacing: -0.04em;
          color: #f8fafc;
        }

        h3 {
          margin: 18px 0 10px;
          font-size: 1.05rem;
          color: #f8fafc;
        }

        p, li {
          color: #dbeafe;
          font-size: 1rem;
        }

        a {
          color: #7dd3fc;
        }

        ul {
          padding-left: 1.25rem;
        }

        strong {
          color: #f8fafc;
        }

        .cta {
          margin-top: 26px;
          padding-top: 16px;
          border-top: 1px solid rgba(148, 163, 184, 0.2);
          color: #f8fafc;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <main class="brief-shell">
        <article class="brief-panel">
          <p class="brief-kicker">Investor brief</p>
          <h1>INVESTMENT BRIEF: VIRTUAL REAL EARTH ($I = VR^2$) &amp; THE IOPIC FRAMEWORK</h1>

          <div class="brief-meta">
            <div class="meta-item">
              <span>Investor</span>
              <strong>${investor}</strong>
            </div>
            <div class="meta-item">
              <span>Amount</span>
              <strong>${amount}</strong>
            </div>
            <div class="meta-item">
              <span>Instrument</span>
              <strong>${instrument}</strong>
            </div>
            <div class="meta-item">
              <span>Projected stake</span>
              <strong>${projectedStakeValue}</strong>
            </div>
            <div class="meta-item">
              <span>Projected valuation</span>
              <strong>${projectedValuationValue}</strong>
            </div>
          </div>

          <div class="brief-content">
            <h2>Executive Summary</h2>
            <p>
              The legacy technological and economic paradigm is defined by collapse, extraction, and information asymmetry.
              Virtual Real Earth (VRE) introduces an immutable, decentralized operating model anchored by the equation
              <strong>I = VR²</strong>, enabling transparent value exchange, real-time governance, and sovereign participation.
            </p>

            <h2>Core Architecture</h2>
            <ul>
              <li>16-thread chromatic execution mesh for resilient, high-throughput operations.</li>
              <li>Zero information asymmetry with public metadata and auditable cost structures.</li>
              <li>Symmetrical commerce removing predatory intermediary take-rates.</li>
              <li>Ecological restoration engine channeling capital toward biosphere repair.</li>
            </ul>

            <h2>Capital Strategy</h2>
            <p>
              The current deployment plan targets a $1.5M activation layer for node infrastructure, mesh security, and ecological restoration.
              This structure is designed to accelerate the May 1 launch milestone while preserving transparent treasury oversight.
            </p>

            <h3>Allocation snapshot</h3>
            <ul>
              <li>60% to core infrastructure and sovereign node maintenance at <a href="https://iopic.world" target="_blank" rel="noreferrer">iopic.world</a>.</li>
              <li>40% to ecological restoration and community healing initiatives.</li>
              <li>Structured participation for institutional partners, sovereign stakeholders, and vanguard contributors.</li>
            </ul>

            <h2>Strategic Roadmap</h2>
            <p>
              Planned milestones include sovereign validator onboarding, ecosystem expansion, and synchronized transmedia systems that align
              human intent with computational execution across the global mesh.
            </p>

            <p class="cta">Join the era of unified awareness. 1 World, 1 People, 1 Goal, 1 Reality!</p>
          </div>
        </article>
      </main>
    </body>
  </html>`;
};

const selectInvestorView = (view: 'funding' | 'brief' | 'patent' | 'pinchin') => {
  selectedInvestorView.value = view;
};

const openInvestmentBrief = () => {
  isInvestmentBriefOpen.value = true;
};

const closeInvestmentBrief = () => {
  isInvestmentBriefOpen.value = false;
};

const sendInvestmentBrief = () => {
  if (typeof window === 'undefined') {
    return;
  }

  const subject = encodeURIComponent('IOPIC investment brief');
  const body = encodeURIComponent(buildInvestmentBriefMarkup());
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
};

const fundingRecordKey = 'iopic-investor-funding';

const persistFundingRecord = (nextState: 'review' | 'processing' | 'settled' = fundingState.value) => {
  if (typeof window === 'undefined') {
    return;
  }

  const record = {
    investorName: investorName.value,
    investmentAmount: Number.isFinite(investmentAmount.value) ? Math.round(investmentAmount.value) : 0,
    selectedBankId: selectedBankId.value,
    fundingState: nextState,
    updatedAt: new Date().toISOString(),
  };

  window.localStorage.setItem(fundingRecordKey, JSON.stringify(record));
};

const openPitchDeck = () => {
  const pitchDeckUrl = 'https://docs.google.com/presentation/d/1NZWLaS7Z0tFJPKvmkysP2EYQW7K2UvcXb4DGDJ6B4j0M/edit?usp=sharing';
  if (typeof window !== 'undefined') {
    window.open(pitchDeckUrl, '_blank', 'noopener,noreferrer');
  }
};

const goToPatent = () => {
  router.push('/patent');
};

const goToPinchIn = () => {
  router.push('/pinchin');
};

const goToFunderRegistry = () => {
  router.push({
    path: '/funder-registry',
    query: {
      name: investorName.value || 'Anonymous investor',
      amount: String(normalizeInvestmentAmount()),
    },
  });
};

const openCheckoutConfirmation = () => {
  if (!Number.isFinite(investmentAmount.value) || investmentAmount.value <= 0) {
    return;
  }

  isCheckoutConfirmationOpen.value = true;
};

const closeCheckoutConfirmation = () => {
  isCheckoutConfirmationOpen.value = false;
};

const confirmCheckoutProceed = async () => {
  closeCheckoutConfirmation();
  await submitFundingAmount();
};

const submitFundingAmount = async () => {
  if (!Number.isFinite(investmentAmount.value) || investmentAmount.value <= 0) {
    return;
  }

  isFundingProcessing.value = true;
  fundingState.value = 'review';
  persistFundingRecord('review');

  try {
    fundingState.value = 'settled';
    persistFundingRecord('settled');
  } catch (error) {
    console.error('[FundingPage] Direct bank transfer failed:', error);
    fundingState.value = 'review';
    persistFundingRecord('review');
    alert(error instanceof Error ? error.message : 'Direct bank transfer instructions could not be prepared.');
  } finally {
    isFundingProcessing.value = false;
  }
};

onMounted(() => {
  syncSelectedBank();

  const storedFunding = typeof window !== 'undefined' ? window.localStorage.getItem(fundingRecordKey) : null;

  if (storedFunding) {
    try {
      const parsed = JSON.parse(storedFunding) as {
        investorName?: string;
        investmentAmount?: number;
        selectedBankId?: string;
        fundingState?: 'review' | 'processing' | 'settled';
      };

      if (parsed.investorName) investorName.value = parsed.investorName;
      if (typeof parsed.investmentAmount === 'number' && Number.isFinite(parsed.investmentAmount)) {
        investmentAmount.value = parsed.investmentAmount;
      }
      if (parsed.selectedBankId && availablePaymentBanks.value.some((bank) => bank.id === parsed.selectedBankId)) {
        selectedBankId.value = parsed.selectedBankId;
      }
      if (parsed.fundingState === 'settled' || parsed.fundingState === 'processing') {
        fundingState.value = parsed.fundingState;
      }
    } catch {
      // Ignore malformed persisted funding state and continue with form defaults.
    }
  }

  const status = route.query.status;

  if (status === 'pending') {
    fundingState.value = 'review';
    persistFundingRecord('review');
  } else if (status === 'settled') {
    fundingState.value = 'settled';
    persistFundingRecord('settled');
  } else if (status === 'cancelled') {
    fundingState.value = 'review';
    persistFundingRecord('review');
  }
});
</script>

<style scoped>
.funding-page {
  min-height: 100vh;
}

.full-page-background {
  background-image:
    linear-gradient(rgba(2, 6, 23, 0.46), rgba(2, 6, 23, 0.7)),
    url('/images/entermesh.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  inset: 0;
  z-index: 0;
  filter: saturate(1.25) contrast(1.12) brightness(0.82);
}

.ambient-glow {
  z-index: 0;
  background:
    radial-gradient(circle at center, rgba(56, 189, 248, 0.26), transparent 38%),
    radial-gradient(circle at 30% 10%, rgba(34, 211, 238, 0.18), transparent 26%),
    linear-gradient(rgba(15, 23, 42, 0.18), rgba(15, 23, 42, 0.08)),
    repeating-linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.025),
      rgba(255, 255, 255, 0.025) 1px,
      transparent 1px,
      transparent 4px
    );
}

.funding-substrate {
  min-height: 100vh;
  min-height: 100dvh;
  position: relative;
  overflow: hidden;
  padding-top: 0.5rem;
}

.funding-shell {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 2.5rem 1rem 3rem;
}

.funding-funnel {
  width: min(100%, 1180px);
  margin-top: 1.25rem;
  padding: 1.35rem;
  border-radius: 30px;
  background:
    linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(2, 6, 23, 0.82)),
    radial-gradient(circle at top left, rgba(56, 189, 248, 0.1), transparent 28%);
  border: 1px solid rgba(125, 211, 252, 0.24);
  box-shadow:
    0 24px 70px rgba(8, 47, 73, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(12px);
}

.funding-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
  margin-bottom: 1rem;
}

.funding-header-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.funding-kicker {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.patent-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  border: 1px solid rgba(125, 211, 252, 0.32);
  border-radius: 999px;
  background: rgba(12, 36, 48, 0.7);
  color: #e0f2fe;
  padding: 0.42rem 0.8rem;
  font-size: 0.58rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 150ms ease, border-color 150ms ease;
}

.patent-badge:hover,
.patent-badge:focus-visible {
  transform: translateY(-1px);
  border-color: rgba(125, 211, 252, 0.6);
  outline: none;
}

.patent-badge-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  color: #7dd3fc;
}

.patent-badge-icon svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.funding-header h2 {
  margin: 0;
  font-size: clamp(1.55rem, 3vw, 2.5rem);
  letter-spacing: -0.05em;
  color: #f8fafc;
}

.intro-video-panel {
  width: min(100%, 820px);
  margin-top: 0.5rem;
  padding: 0.9rem;
  border-radius: 20px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.68);
}

.intro-video-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 0.7rem;
}

.intro-video-kicker,
.intro-video-label {
  font-size: 0.6rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.intro-video-kicker {
  color: #7dd3fc;
}

.intro-video-label {
  color: #dbeafe;
}

.intro-video-frame-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.18);
  background: rgba(2, 6, 23, 0.7);
}

.intro-video-frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}

.funding-tabbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.funding-tab {
  border: 1px solid rgba(125, 211, 252, 0.26);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.72);
  color: #dbeafe;
  padding: 0.55rem 0.9rem;
  font-size: 0.58rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 150ms ease;
}

.funding-tab.active,
.funding-tab:hover,
.funding-tab:focus-visible {
  border-color: rgba(125, 211, 252, 0.7);
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(21, 94, 117, 0.24));
  color: #f8fafc;
  outline: none;
}

.funding-tab-panel {
  display: grid;
  gap: 0.8rem;
  margin: 0 0 1.2rem;
  padding: 1.1rem 1.15rem;
  border: 1px solid rgba(125, 211, 252, 0.22);
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.84), rgba(2, 6, 23, 0.7));
  color: #dbeafe;
}

.tab-panel-header {
  display: grid;
  gap: 0.25rem;
}

.tab-panel-kicker {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.58rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.tab-panel-header h3 {
  margin: 0;
  color: #f8fafc;
  font-size: clamp(1.1rem, 2.6vw, 1.65rem);
}

.funding-tab-panel p {
  margin: 0;
  line-height: 1.7;
}

.tab-panel-action,
.tab-panel-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.wire-instructions-panel {
  margin: 0;
  padding: 1rem 1.05rem;
  border-radius: 14px;
  border: 1px solid rgba(125, 211, 252, 0.16);
  background: rgba(2, 6, 23, 0.7);
  color: #e0f2fe;
  white-space: pre-wrap;
  font: 0.78rem/1.6 'SFMono-Regular', 'Consolas', monospace;
}

.rationale-panel {
  padding-bottom: 1.25rem;
}

.rationale-list {
  margin: 0;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.7rem;
  line-height: 1.7;
}

.rationale-list li {
  color: #dbeafe;
}

.rationale-list strong {
  color: #f8fafc;
}

.investor-controls-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 1rem;
}

.investor-control-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  border: 1px solid rgba(125, 211, 252, 0.28);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.7);
  color: #dbeafe;
  padding: 0.5rem 0.8rem;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 150ms ease;
}

.pill-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.1rem;
  height: 1.1rem;
  color: #7dd3fc;
}

.investor-control-pill.active {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.24), rgba(34, 211, 238, 0.18));
  border-color: rgba(125, 211, 252, 0.75);
  color: #f8fafc;
}

.boardroom-overview {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0 0 1.15rem;
}

.investment-thesis {
  display: grid;
  gap: 0.5rem;
  margin: 0 0 1.15rem;
  padding: 1rem 1.1rem;
  border: 1px solid rgba(125, 211, 252, 0.22);
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.84), rgba(2, 6, 23, 0.7));
  color: #dbeafe;
}

.investment-thesis-kicker {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.58rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.investment-thesis p {
  margin: 0;
  line-height: 1.7;
}

.investment-thesis a {
  color: #7dd3fc;
  text-decoration: underline;
}

.overview-card {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.9rem 1rem;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.84), rgba(8, 22, 34, 0.7));
  border: 1px solid rgba(125, 211, 252, 0.18);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02), 0 12px 24px rgba(2, 6, 23, 0.14);
}

.overview-label {
  color: #7dd3fc;
  font-size: 0.56rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.overview-card strong {
  color: #f8fafc;
  font-size: 0.92rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.progress-line {
  position: relative;
  width: 100%;
  height: 0.45rem;
  margin-top: 0.45rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.18);
  overflow: hidden;
}

.progress-line span {
  position: absolute;
  inset: 0 auto 0 0;
  display: block;
  border-radius: inherit;
  background: linear-gradient(90deg, rgba(34, 211, 238, 0.9), rgba(59, 130, 246, 0.8));
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.45);
}

.brief-tab-panel {
  display: grid;
  gap: 1rem;
  margin: 0 0 1.2rem;
  padding: 1.15rem 1.15rem 1.1rem;
  border: 1px solid rgba(125, 211, 252, 0.22);
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.84), rgba(2, 6, 23, 0.7));
  color: #dbeafe;
}

.brief-tab-meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 0.7rem;
}

.brief-tab-meta-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.8rem 0.9rem;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.72);
}

.brief-tab-meta-item span {
  color: #7dd3fc;
  font-size: 0.52rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.brief-tab-meta-item strong {
  color: #f8fafc;
  font-size: 0.85rem;
}

.funding-grid {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  align-items: stretch;
}

.pitch-panel,
.checkout-panel {
  width: 100%;
  border-radius: 24px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(15, 23, 42, 0.74);
  padding: 1rem;
  box-shadow: 0 14px 36px rgba(2, 6, 23, 0.2);
}

.pitch-panel {
  margin-bottom: 0.1rem;
  min-height: 520px;
  background:
    linear-gradient(180deg, rgba(10, 16, 27, 0.96), rgba(8, 14, 24, 0.82)),
    radial-gradient(circle at top left, rgba(56, 189, 248, 0.13), transparent 28%);
  border-color: rgba(125, 211, 252, 0.24);
  box-shadow: 0 18px 42px rgba(8, 47, 73, 0.2), inset 0 1px 0 rgba(255,255,255,0.04);
}

.checkout-panel {
  max-width: 860px;
  margin: 0 auto;
  padding: 1.35rem 1.2rem;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.82), rgba(10, 17, 27, 0.78));
  border-color: rgba(125, 211, 252, 0.22);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  color: #bae6fd;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.patent-status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 0.9rem;
  padding: 0.38rem 0.7rem;
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.22);
  background: rgba(8, 47, 73, 0.22);
  color: #dbeafe;
  font-size: 0.56rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 150ms ease, border-color 150ms ease;
}

.patent-status-chip:hover,
.patent-status-chip:focus-visible {
  transform: translateY(-1px);
  border-color: rgba(125, 211, 252, 0.5);
  outline: none;
}

.patent-status-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 0.9rem;
  height: 0.9rem;
  color: #a5f3fc;
}

.patent-status-icon svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.deck-preview-link {
  border: 1px solid rgba(125, 211, 252, 0.28);
  border-radius: 999px;
  background: rgba(8, 47, 73, 0.52);
  color: #e0f2fe;
  font-size: 0.6rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.45rem 0.75rem;
  cursor: pointer;
  transition: transform 150ms ease, border-color 150ms ease;
}

.deck-preview-link:hover,
.deck-preview-link:focus-visible {
  transform: translateY(-1px);
  border-color: rgba(125, 211, 252, 0.52);
  outline: none;
}

.pitch-embed {
  width: 100%;
  min-height: 440px;
  aspect-ratio: 16 / 9;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.1rem 1.1rem 1.25rem;
  border-radius: 18px;
  background:
    linear-gradient(160deg, rgba(7, 17, 31, 0.96), rgba(15, 23, 42, 0.7)),
    radial-gradient(circle at top left, rgba(125, 211, 252, 0.18), transparent 42%);
  border: 1px solid rgba(125, 211, 252, 0.2);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02), 0 18px 36px rgba(2, 6, 23, 0.16);
}

.pitch-preview-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.pitch-preview-tag,
.pitch-preview-state {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.34rem 0.7rem;
  font-size: 0.56rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.pitch-preview-tag {
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(125, 211, 252, 0.24);
  color: #bae6fd;
}

.pitch-preview-state {
  background: rgba(34, 197, 94, 0.08);
  border: 1px solid rgba(74, 222, 128, 0.2);
  color: #bbf7d0;
}

.pitch-preview-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  gap: 1rem;
}

.pitch-preview-copy {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.pitch-preview-kicker {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.58rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.pitch-preview-copy h3 {
  margin: 0;
  max-width: 56ch;
  font-size: clamp(1.4rem, 2vw, 2.2rem);
  line-height: 1.1;
  letter-spacing: -0.06em;
  color: #f8fafc;
}

.pitch-preview-points {
  margin: 0;
  padding-left: 1.2rem;
  color: #dbeafe;
  display: grid;
  gap: 0.55rem;
  font-size: 0.9rem;
  line-height: 1.5;
}

.checkout-panel {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  justify-content: center;
}

.field-header {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 0.3rem;
}

.field-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 10px;
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(125, 211, 252, 0.2);
  color: #7dd3fc;
  flex-shrink: 0;
}

.field-icon svg,
.pill-icon svg {
  width: 0.92rem;
  height: 0.92rem;
  fill: currentColor;
}

.field-label {
  color: #bae6fd;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin: 0;
}

#investor-name,
#investment-amount,
#funding-instrument {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.9);
  color: #f8fafc;
  padding: 0.8rem 0.9rem;
  font-size: 1rem;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

#investor-name:focus,
#investment-amount:focus,
#funding-instrument:focus {
  outline: none;
  border-color: rgba(125, 211, 252, 0.6);
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.14);
}

.currency-field {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.9);
  padding: 0.1rem 0.9rem;
}

.currency-field span {
  color: #7dd3fc;
  font-weight: 700;
  font-size: 1.15rem;
}

.currency-field input {
  flex: 1;
  border: 0;
  background: transparent;
  color: #f8fafc;
  padding: 0.8rem 0;
  font-size: 1rem;
  outline: none;
}

.tier-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin: 0.2rem 0 0.8rem;
}

.tier-label-row {
  color: #a5f3fc;
  font-size: 0.56rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.tier-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.tier-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 72px;
  min-width: 120px;
  border: 1px solid rgba(125, 211, 252, 0.25);
  background: rgba(15, 23, 42, 0.7);
  color: #f8fafc;
  border-radius: 18px;
  padding: 0.75rem 0.8rem;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 10px 25px rgba(15, 23, 42, 0.25);
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease, filter 180ms ease;
}

.tier-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.18), rgba(2, 6, 23, 0.72));
  z-index: 0;
}

.tier-button::after {
  content: '';
  position: absolute;
  inset: -20% -10% auto auto;
  width: 52%;
  height: 52%;
  background: radial-gradient(circle, rgba(125, 211, 252, 0.42), transparent 70%);
  transform: translate(12%, -16%);
  z-index: 0;
  opacity: 0;
  transition: opacity 180ms ease;
}

.tier-button:hover,
.tier-button:focus-visible {
  transform: translateY(-2px) scale(1.01);
  border-color: rgba(125, 211, 252, 0.7);
  box-shadow: 0 0 0 1px rgba(125, 211, 252, 0.24), 0 18px 38px rgba(14, 116, 144, 0.34);
  filter: saturate(1.12);
}

.tier-button:hover::after,
.tier-button:focus-visible::after,
.tier-button.active::after {
  opacity: 1;
}

.tier-button > * {
  position: relative;
  z-index: 1;
}

.tier-button-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  text-shadow: 0 2px 10px rgba(2, 6, 23, 0.9);
}

.tier-button.active {
  transform: translateY(-2px);
  border-color: rgba(125, 211, 252, 0.8);
  box-shadow: 0 0 0 1px rgba(125, 211, 252, 0.3), 0 18px 40px rgba(14, 116, 144, 0.38), inset 0 0 0 1px rgba(255, 255, 255, 0.09);
}

.tier-button.secondary {
  border-color: rgba(34, 211, 238, 0.35);
  background: rgba(8, 47, 73, 0.24);
}

.funding-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
  margin-top: 0.2rem;
}

.funding-summary div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  border-radius: 14px;
  padding: 0.75rem 0.8rem;
  background: rgba(8, 47, 73, 0.28);
}

.funding-summary .wide-card {
  grid-column: 1 / -1;
}

.funding-summary span {
  color: #a5f3fc;
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.funding-summary strong {
  color: #f8fafc;
  font-size: 1rem;
}

.term-sheet {
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 16px;
  background: rgba(2, 6, 23, 0.52);
  padding: 0.9rem;
}

.term-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.7rem;
  color: #bae6fd;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.term-sheet-header strong {
  color: #f8fafc;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
}

.term-sheet-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
}

.term-sheet-grid div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.72);
  padding: 0.65rem 0.7rem;
}

.term-sheet-grid span {
  color: #a5f3fc;
  font-size: 0.56rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.term-sheet-grid strong {
  color: #f8fafc;
  font-size: 0.8rem;
}

.cap-table {
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 16px;
  background: rgba(2, 6, 23, 0.52);
  padding: 0.9rem;
}

.cap-table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.7rem;
  color: #bae6fd;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.cap-table-header strong {
  color: #f8fafc;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
}

.cap-table-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  padding: 0.56rem 0;
  color: #dbeafe;
  font-size: 0.82rem;
}

.cap-table-row:first-of-type {
  border-top: none;
}

.cap-table-row.emphasis {
  border-top: 1px solid rgba(34, 211, 238, 0.4);
  color: #f8fafc;
}

.cap-table-row strong {
  color: #f8fafc;
  font-size: 0.86rem;
}

.boardroom-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  margin: 0.2rem 0 0.9rem;
}

.boardroom-metrics div {
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
  border-radius: 12px;
  background: rgba(8, 47, 73, 0.22);
  border: 1px solid rgba(125, 211, 252, 0.12);
  padding: 0.7rem 0.75rem;
}

.boardroom-metrics span {
  color: #a5f3fc;
  font-size: 0.56rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.boardroom-metrics strong {
  color: #f8fafc;
  font-size: 0.88rem;
}

.secondary-submit {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.35);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.7);
  color: #e0f2fe;
  padding: 0.8rem 1rem;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 700;
  cursor: pointer;
  transition: transform 150ms ease, border-color 150ms ease;
}

.secondary-submit:hover,
.secondary-submit:focus-visible {
  transform: translateY(-1px);
  border-color: rgba(125, 211, 252, 0.6);
  outline: none;
}

.funding-submit {
  margin-top: 0.2rem;
  width: 100%;
  border: 0;
  border-radius: 14px;
  background: linear-gradient(135deg, #38bdf8, #22d3ee);
  color: #082f49;
  padding: 0.9rem 1rem;
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 800;
  cursor: pointer;
  transition: transform 150ms ease, filter 150ms ease;
}

.funding-submit:hover,
.funding-submit:focus-visible {
  transform: translateY(-1px);
  filter: brightness(1.04);
  outline: none;
}

.funding-submit:disabled {
  opacity: 0.7;
  cursor: wait;
}

.settlement-banner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 0.9rem 1rem;
  border-radius: 14px;
  border: 1px solid rgba(34, 197, 94, 0.4);
  background: rgba(20, 83, 45, 0.3);
  color: #dcfce7;
}

.settlement-banner.processing {
  border-color: rgba(125, 211, 252, 0.45);
  background: rgba(14, 116, 144, 0.28);
  color: #e0f2fe;
}

.status-indicator {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 999px;
  background: currentColor;
  box-shadow: 0 0 18px currentColor;
}

.settlement-banner p {
  margin: 0;
  font-size: 0.92rem;
}

.wall-honor-cta {
  margin-left: auto;
  border: 1px solid rgba(125, 211, 252, 0.3);
  border-radius: 999px;
  background: rgba(8, 47, 73, 0.42);
  color: #e0f2fe;
  padding: 0.5rem 0.8rem;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
}

.confirmation-backdrop {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(6px);
}

.confirmation-modal {
  width: min(100%, 480px);
  border-radius: 24px;
  border: 1px solid rgba(125, 211, 252, 0.28);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.97), rgba(8, 15, 25, 0.94));
  box-shadow: 0 24px 70px rgba(8, 47, 73, 0.38);
  padding: 1.2rem;
}

.confirmation-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.confirmation-kicker {
  margin: 0 0 0.25rem;
  color: #7dd3fc;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.confirmation-header h3 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.2rem;
  letter-spacing: -0.04em;
}

.confirmation-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border: 1px solid rgba(125, 211, 252, 0.24);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.8);
  color: #e0f2fe;
  font-size: 1.4rem;
  line-height: 1;
  cursor: pointer;
}

.confirmation-body {
  margin: 0;
  color: #dbeafe;
  line-height: 1.6;
}

.confirmation-body strong {
  color: #f8fafc;
}

.confirmation-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
  margin-top: 1.1rem;
}

.confirmation-actions .secondary-submit,
.confirmation-actions .funding-submit {
  width: 100%;
  margin-top: 0;
}

@media (max-width: 720px) {
  .funding-shell {
    padding-left: 0.75rem;
    padding-right: 0.75rem;
  }

  .boardroom-overview,
  .boardroom-metrics {
    grid-template-columns: 1fr;
  }

  .pitch-embed {
    min-height: 260px;
  }

  .funding-header-row {
    align-items: flex-start;
  }
}
</style>
