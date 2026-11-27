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
            </div>
            <h2>Fund the launch.</h2>
            <div class="funding-tabbar" role="tablist" aria-label="Investor funding tabs">
              <button type="button" class="funding-tab" :class="{ active: activeFundingTab === 'funding' }" @click="activeFundingTab = 'funding'">Funding</button>
              <button type="button" class="funding-tab" :class="{ active: activeFundingTab === 'pitch' }" @click="activeFundingTab = 'pitch'; openPitchDeck()">Pitch Deck</button>
              <button type="button" class="funding-tab" :class="{ active: activeFundingTab === 'brief' }" @click="activeFundingTab = 'brief'; shareInvestmentBrief()">Investment brief</button>
              <button type="button" class="funding-tab" :class="{ active: activeFundingTab === 'patent' }" @click="activeFundingTab = 'patent'; goToPatent()">Patent</button>
            </div>
          </div>

          <div class="investor-controls-row" aria-label="Investor controls row">
            <div class="investor-control-pill active">
              <span class="pill-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v13A2.5 2.5 0 0 1 17.5 21h-11A2.5 2.5 0 0 1 4 18.5v-13Zm2.5-.5a.5.5 0 0 0-.5.5v13c0 .28.22.5.5.5h11a.5.5 0 0 0 .5-.5v-13a.5.5 0 0 0-.5-.5h-11Zm1.5 2h8v2h-8V7Zm0 4h8v2h-8v-2Zm0 4h5v2h-5v-2Z"/></svg>
              </span>
              Funding
            </div>
            <button type="button" class="investor-control-pill" @click="activeFundingTab = 'brief'; shareInvestmentBrief()">
              <span class="pill-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-11Zm2.2-.5 7.8 5.3 7.8-5.3H5.2Zm15.3 2.1-7.7 5.2a1 1 0 0 1-1.2 0L4 8.1v9.4c0 .28.22.5.5.5h13a.5.5 0 0 0 .5-.5V8.1Z"/></svg>
              </span>
              Investment brief
            </button>
          </div>

          <div class="boardroom-overview" aria-label="Boardroom overview metrics">
          <div class="overview-card">
            <span class="overview-label">Raise</span>
            <strong>$1.5M</strong>
          </div>
          <div class="overview-card">
            <span class="overview-label">Access</span>
            <strong>Investor gateway</strong>
          </div>
          <div class="overview-card">
            <span class="overview-label">Mode</span>
            <strong>Boardroom flow</strong>
          </div>
          </div>

          <div v-if="activeFundingTab === 'brief' || activeFundingTab === 'funding'" class="brief-panel" aria-label="Investment brief narrative">
            <div class="brief-header">
              <p class="brief-kicker">INVESTMENT BRIEF: VIRTUAL REAL EARTH ($I = VR^2$) &amp; THE IOPIC FRAMEWORK</p>
              <h3>Activating Sovereign Substrate &amp; Decentralized 16-Thread Architecture</h3>
              <p class="brief-meta">Target Platform: iopic.world   Prepared For: Institutional Partners, Sovereign Stakeholders, and Vanguard Contributors</p>
            </div>

            <div class="brief-content">
              <section class="brief-section">
                <h4>1. Executive Summary &amp; Thesis</h4>
                <p>
                  The legacy technological and economic paradigm (2017–2027) is defined by structural collapse,
                  hyper-centralized extraction, information asymmetry, and systemic friction. As the legacy model reaches
                  its terminal limit, Virtual Real Earth (VRE) introduces an immutable, decentralized operating model anchored by the
                  Equation of Binary Relativity: <strong>I = VR^2</strong>.
                </p>
                <p>
                  Powered by a 16-thread chromatic execution mesh, VRE replaces extractive legacy cloud architectures with zero
                  information asymmetry, fully transparent labor/cost metadata, and symmetrical commerce. VRE represents the definitive
                  transition from legacy fragmentation to 1 World, 1 People, 1 Goal, 1 Reality!
                </p>
              </section>

              <section class="brief-section">
                <h4>2. Core Architecture: The 16-Thread Execution Mesh</h4>
                <p>Unlike legacy infrastructure prone to single points of failure, opacity, and artificial scarcity, the IOPIC framework distributes computational and economic weight across 16 synchronous execution threads:</p>
                <ul>
                  <li>Substrate Anchoring: Unalterable geospatial and temporal anchoring via 4D coordinate systems.</li>
                  <li>Symmetrical Commerce: Direct value exchange removing predatory intermediary take-rates.</li>
                  <li>Zero Information Symmetry: Openly broadcasted metadata, true labor costs, and resource flows.</li>
                  <li>Autonomous Peer Validation: Decentralized consensus protocol eliminating trust bottlenecks.</li>
                  <li>Global Consensus Radar: Real-time visualization and monitoring of node health and mesh integrity.</li>
                  <li>Multi-Factor Node Onboarding: Cryptographically secure, friction-free sovereign participation.</li>
                  <li>Ecological Restoration Engine: Direct capital channeling toward planetary biosphere repair.</li>
                  <li>Dynamic UI Weave: Fluid, low-latency client rendering via Vue 3, TypeScript, and Firebase.</li>
                  <li>Smart Contract Interoperability: Native support for verifiable multi-party agreements.</li>
                  <li>Resilient Redundancy: Distributed mesh architecture immune to central server blackouts.</li>
                  <li>Identity &amp; Respect Protocol: Sovereign user sovereignty safeguarding privacy and autonomy.</li>
                  <li>Thematic Narrative Layer: Synchronized transmedia integration (Sci-Fi / Reality Time Police).</li>
                  <li>Cross-Sector Collaboration: Engaging technology, environment, and healthcare via ISAAC.</li>
                  <li>Automated CI/CD Pipeline: Continuous, self-testing GitHub Actions deployment infrastructure.</li>
                  <li>Treasury &amp; Funding Transparency: Publicly auditable allocations at iopic.world/funding.</li>
                  <li>Unified Awareness Core: The ultimate synthesis of human intent and computational execution (I = VR^2).</li>
                </ul>
              </section>

              <section class="brief-section">
                <h4>3. Seed Funding Strategy ($1.5M Capital Allocation)</h4>
                <p>
                  To accelerate node deployment, harden mesh security, and fund large-scale ecological rehabilitation ahead of the May 1st activation milestone, the following capitalization structure is active:
                </p>
                <ul>
                  <li>Vanguard Tier ($500k Target / 33%): Strategic early backers securing foundational governance rights and premier node placement.</li>
                  <li>Institutional Partners ($600k Target / 40%): Enterprise and cross-sector stakeholders driving large-scale ecosystem integration.</li>
                  <li>Community Crowdfunding ($400k Target / 27%): Grassroots participation anchored via public contribution portals at iopic.world/funding.</li>
                </ul>
                <p><strong>Capital Deployment Breakdown:</strong></p>
                <ul>
                  <li>60% ($900,000): Core Infrastructure &amp; Sovereign Node Maintenance at iopic.world.</li>
                  <li>40% ($600,000): Biosphere Restoration &amp; Ecological Healing Projects at iopic.world/funding.</li>
                </ul>
              </section>

              <section class="brief-section">
                <h4>4. Membership Tiers &amp; Standard Contribution Model</h4>
                <p>Participation within the Ime's Sovereign Apex Access Collaborative (ISAAC) requires adherence to the Sovereign Respect Protocol:</p>
                <ul>
                  <li><strong>Standard Sovereign Node Contributor:</strong> Annual Standard Contribution: $10,000 USD minimum. Allocation: $6,000 direct sovereign node maintenance (iopic.world) + $4,000 ecological restoration (iopic.world/funding).</li>
                  <li><strong>Vanguard Apex Partner:</strong> Annual Contribution: $50,000+ USD. Privileges: Direct governance weighting across the 16-thread mesh, priority node routing, and executive participation in ISAAC cross-sector initiatives.</li>
                </ul>
              </section>

              <section class="brief-section">
                <h4>5. Strategic Roadmap &amp; Milestones</h4>
                <ul>
                  <li><strong>May 1st Activation Date:</strong> Full operational launch of the 16-thread execution mesh and live global consensus radar.</li>
                  <li><strong>Ecosystem Expansion:</strong> Scaling decentralized node onboarding, automated peer validation, and real-time telemetry across global deployment zones.</li>
                  <li><strong>Transmedia Synergy:</strong> Deployment of immersive narrative assets (Reality Time Police) reinforcing the philosophical and architectural necessity of the IOPIC age.</li>
                </ul>
                <p class="brief-cta">JOIN THE ERA OF UNIFIED AWARENESS. 1 World, 1 People, 1 Goal, 1 Reality!</p>
              </section>
            </div>
          </div>

          <div v-else-if="activeFundingTab === 'pitch'" class="funding-tab-panel" aria-live="polite">
            <div class="tab-panel-header">
              <p class="tab-panel-kicker">Pitch Deck</p>
              <h3>Investor narrative and ecosystem overview</h3>
            </div>
            <p>
              Review the market thesis, ecosystem architecture, and capital strategy behind IOPIC’s sovereign digital infrastructure.
            </p>
            <button type="button" class="funding-submit tab-panel-action" @click="openPitchDeck">Open pitch deck</button>
          </div>

          <div v-else-if="activeFundingTab === 'patent'" class="funding-tab-panel" aria-live="polite">
            <div class="tab-panel-header">
              <p class="tab-panel-kicker">Patent</p>
              <h3>Foundational IP and virtual reality execution design</h3>
            </div>
            <p>
              IOPIC’s sovereign patent establishes the legal and technical framework for Virtual Real Earth (VRE) as a digital twin operating system for planetary coordination, consensus, and governance.
            </p>
            <button type="button" class="funding-submit tab-panel-action" @click="goToPatent">Open patent</button>
          </div>

          <div v-if="activeFundingTab === 'funding'" class="funding-grid">
            <form class="checkout-panel" @submit.prevent="openCheckoutConfirmation">
              <div class="checkout-panel-header">
                <div>
                  <p class="checkout-kicker">Payment</p>
                  <h3>Funding profile</h3>
                </div>
                <span class="checkout-status-dot" aria-hidden="true"></span>
              </div>

              <div class="field-header">
                <span class="field-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false"><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Zm9-6h-2.02A4.97 4.97 0 0 1 18 12.5a5.08 5.08 0 0 1-.94 2.96l1.42 1.42A7.08 7.08 0 0 0 21 12a7.02 7.02 0 0 0-.06-1.03l.06-.97Z"/></svg>
                </span>
                <label class="field-label" for="investor-name">Investor</label>
              </div>
              <input id="investor-name" v-model="investorName" type="text" placeholder="Name or fund" />

              <div class="field-header">
                <span class="field-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false"><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Zm9-6h-2.02A4.97 4.97 0 0 1 18 12.5a5.08 5.08 0 0 1-.94 2.96l1.42 1.42A7.08 7.08 0 0 0 21 12a7.02 7.02 0 0 0-.06-1.03l.06-.97Z"/></svg>
                </span>
                <label class="field-label" for="quick-investment-amount">Invest as</label>
              </div>
              <label class="budget-select-wrap" for="quick-investment-amount">
                <select id="quick-investment-amount" v-model.number="investmentAmount" aria-label="Select investment amount">
                  <option v-for="option in quickInvestmentOptions" :key="option" :value="option">
                    ${{ option.toLocaleString() }}
                  </option>
                </select>
              </label>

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
                    <span class="tier-button-label">{{ tier.label }} · ${{ formatTierAmount(tier.value) }}</span>
                  </button>
                </div>
              </div>

              <div class="payment-form-grid">
                <div>
                  <div class="field-header">
                    <span class="field-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" focusable="false"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9Zm2.5-.5a.5.5 0 0 0-.5.5v9c0 .28.22.5.5.5h13a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-13Zm2 2h9v2h-9V9Zm0 4h5v2h-5v-2Z"/></svg>
                    </span>
                    <label class="field-label" for="selected-bank">Payment bank</label>
                  </div>
                  <select id="selected-bank" v-model="selectedBankId">
                    <option v-for="bank in availablePaymentBanks" :key="bank.id" :value="bank.id">
                      {{ bank.name }}
                    </option>
                  </select>
                </div>

                <div>
                  <div class="field-header">
                    <span class="field-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" focusable="false"><path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 4h10M9 2v4m6-4v4M8 12h8M8 16h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>
                    </span>
                    <label class="field-label" for="funding-instrument">Instrument</label>
                  </div>
                  <select id="funding-instrument" v-model="fundingInstrument">
                    <option value="SAFE">SAFE</option>
                    <option value="Preferred Note">Preferred Note</option>
                    <option value="Equity">Equity</option>
                  </select>
                </div>
              </div>

              <div class="funding-summary">
                <div>
                  <span>Projected stake</span>
                  <strong>{{ projectedStake }}</strong>
                </div>
                <div>
                  <span>Valuation</span>
                  <strong>{{ projectedValuation }}</strong>
                </div>
                <div class="wide-card">
                  <span>Use of proceeds</span>
                  <strong>{{ useOfProceeds }}</strong>
                </div>
              </div>

              <div class="term-sheet">
                <div class="term-sheet-header">
                  <span>Term sheet</span>
                  <strong>{{ termSheet.instrument }}</strong>
                </div>
                <div class="term-sheet-grid">
                  <div>
                    <span>Cap</span>
                    <strong>{{ termSheet.cap }}</strong>
                  </div>
                  <div>
                    <span>Discount</span>
                    <strong>{{ termSheet.discount }}</strong>
                  </div>
                  <div>
                    <span>Return</span>
                    <strong>{{ termSheet.return }}</strong>
                  </div>
                </div>
              </div>

              <div class="cap-table">
                <div class="cap-table-header">
                  <span>Cap table</span>
                  <strong>Post-money</strong>
                </div>
                <div class="cap-table-row">
                  <span>Founders</span>
                  <strong>{{ founderPool }}</strong>
                </div>
                <div class="cap-table-row">
                  <span>Advisors</span>
                  <strong>{{ advisorReserve }}</strong>
                </div>
                <div class="cap-table-row">
                  <span>Employees</span>
                  <strong>{{ employeePool }}</strong>
                </div>
                <div class="cap-table-row emphasis">
                  <span>Investor</span>
                  <strong>{{ postMoneyOwnership }}</strong>
                </div>
              </div>

              <div class="boardroom-metrics">
                <div>
                  <span>Settlement</span>
                  <strong>{{ settlementStatusLabel }}</strong>
                </div>
                <div>
                  <span>Investor</span>
                  <strong>{{ investorName || 'Anonymous' }}</strong>
                </div>
                <div>
                  <span>Payment</span>
                  <strong>{{ formattedInvestment }}</strong>
                </div>
              </div>

              <button class="funding-submit" type="submit" :disabled="isFundingProcessing">
                {{ isFundingProcessing ? 'Preparing wire' : 'Check Out' }}
              </button>
            </form>
          </div>

          <div v-if="isCheckoutConfirmationOpen" class="confirmation-overlay" role="dialog" aria-modal="true">
            <div class="confirmation-card">
              <div class="confirmation-header">
                <div>
                  <p class="confirmation-kicker">Confirm funding</p>
                  <h3>Review funding details</h3>
                </div>
                <button type="button" class="confirmation-close" @click="closeCheckoutConfirmation" aria-label="Close confirmation">
                  ×
                </button>
              </div>

              <p class="confirmation-body">
                You’re preparing a <strong>{{ formattedInvestment }}</strong> commitment from <strong>{{ investorName || 'Anonymous investor' }}</strong>.
                This will generate a direct wire instruction for the <strong>{{ selectedBankDetails.bankName }}</strong> account and prefill your funding email.
              </p>

              <div class="confirmation-actions">
                <button type="button" class="secondary-submit" @click="closeCheckoutConfirmation">Cancel</button>
                <button type="button" class="funding-submit" @click="confirmCheckoutProceed">Prepare wire</button>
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
import { useBankLinkingStore } from '@/stores/bankLinking';

const route = useRoute();
const router = useRouter();
const bankLinkingStore = useBankLinkingStore();
const investorName = ref('');
const investmentAmount = ref(25000);
const activeFundingTab = ref<'funding' | 'pitch' | 'wire' | 'brief' | 'patent'>('funding');
const isFundingProcessing = ref(false);
const isCheckoutConfirmationOpen = ref(false);
const fundingState = ref<'review' | 'processing' | 'settled'>('review');
const fundingInstrument = ref<'SAFE' | 'Preferred Note' | 'Equity'>('SAFE');
const selectedBankId = ref('navy_federal');
const quickInvestmentOptions = [100, 500, 1000, 5000];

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

const bankTransferCatalog: Record<string, {
  id: string;
  bankName: string;
  beneficiary: string;
  accountType: string;
  accountNumber: string;
  routingNumber: string;
  memo: string;
  email: string;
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
  },
};

const availablePaymentBanks = computed(() => {
  const linkedBanks = bankLinkingStore.linkedBanks.map((bank) => ({
    id: bank.id,
    name: bank.name,
  }));

  const fallbackBanks = Object.values(bankTransferCatalog).map((bank) => ({
    id: bank.id,
    name: bank.bankName,
  }));

  const merged = [...linkedBanks, ...fallbackBanks];
  const uniqueBanks = merged.filter(
    (bank, index, list) => list.findIndex((entry) => entry.id === bank.id) === index,
  );

  return uniqueBanks.length ? uniqueBanks : fallbackBanks;
});

const selectedBankDetails = computed(() => {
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
  const preferredBank = availablePaymentBanks.value.find((bank) => bank.id === selectedBankId.value)
    ?? availablePaymentBanks.value[0];

  if (preferredBank) {
    selectedBankId.value = preferredBank.id;
  }
};

const formatTierAmount = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
    notation: 'compact',
  }).format(amount).replace(/\.0$/, '');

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

const formattedInvestment = computed(() =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(normalizeInvestmentAmount()),
);

const projectedStake = computed(() => {
  const amount = normalizeInvestmentAmount();
  const stake = (amount / 1500000) * 100;
  return `${stake.toFixed(stake >= 10 ? 1 : 2)}%`;
});

const termSheet = computed(() => {
  const amount = normalizeInvestmentAmount();

  switch (fundingInstrument.value) {
    case 'Preferred Note':
      return {
        instrument: 'Preferred Note',
        cap: '$1.5M',
        discount: '8%',
        return: `${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount * 1.12)}`,
      };
    case 'Equity':
      return {
        instrument: 'Equity',
        cap: '6.0% founder pool',
        discount: 'N/A',
        return: `${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount * 1.18)}`,
      };
    default:
      return {
        instrument: 'SAFE',
        cap: '$2.0M',
        discount: '20%',
        return: `${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount * 1.2)}`,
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
  const valuation = amount * 60;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(valuation);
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

const shareInvestmentBrief = () => {
  const subject = encodeURIComponent('IOPIC investment brief');
  const body = encodeURIComponent(
    `Investor: ${investorName.value || 'Anonymous'}\nInvestment Amount: ${formattedInvestment.value}\nInstrument: ${fundingInstrument.value}\nProjected Stake: ${projectedStake.value}\nValuation: ${projectedValuation.value}\n`,
  );
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
};

const goToPatent = () => {
  router.push('/patent');
};

const openPitchDeck = () => {
  const pitchDeckUrl = 'https://docs.google.com/presentation/d/1NZWLaS7Z0tFJPKvmkysP2EYQW7K2UvcXb4DGDJ6B4j0M/edit?usp=sharing';
  if (typeof window !== 'undefined') {
    window.open(pitchDeckUrl, '_blank', 'noopener,noreferrer');
  }
};

const fundingRecordKey = 'iopic-investor-funding';

const persistFundingRecord = (nextState: 'review' | 'processing' | 'settled' = fundingState.value) => {
  if (typeof window === 'undefined') return;

  const record = {
    investorName: investorName.value,
    investmentAmount: Number.isFinite(investmentAmount.value) ? Math.round(investmentAmount.value) : 0,
    fundingState: nextState,
    updatedAt: new Date().toISOString(),
  };

  window.localStorage.setItem(fundingRecordKey, JSON.stringify(record));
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
    throw new Error('Please enter a valid investment amount.');
  }

  isFundingProcessing.value = true;
  fundingState.value = 'processing';
  persistFundingRecord('processing');

  try {
    fundingState.value = 'settled';
    persistFundingRecord('settled');
  } catch (error) {
    console.error('[InvestPage] Direct bank transfer failed:', error);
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
        fundingState?: 'review' | 'processing' | 'settled';
      };

      if (parsed.investorName) investorName.value = parsed.investorName;
      if (typeof parsed.investmentAmount === 'number' && Number.isFinite(parsed.investmentAmount)) {
        investmentAmount.value = parsed.investmentAmount;
      }
      if (parsed.fundingState === 'settled' || parsed.fundingState === 'processing') {
        fundingState.value = parsed.fundingState;
      }
    } catch {
      // Ignore malformed state.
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

.funding-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 0.6rem;
}

.funding-link {
  border: 1px solid rgba(125, 211, 252, 0.25);
  border-radius: 999px;
  background: rgba(12, 36, 48, 0.45);
  color: #e0f2fe;
  padding: 0.42rem 0.8rem;
  font-size: 0.58rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color 150ms ease, transform 150ms ease;
}

.funding-link--wire {
  border-color: rgba(34, 211, 238, 0.46);
  background: linear-gradient(135deg, rgba(14, 116, 144, 0.28), rgba(8, 47, 73, 0.32));
  box-shadow: inset 0 0 0 1px rgba(125, 211, 252, 0.12), 0 8px 18px rgba(14, 116, 144, 0.18);
}

.funding-link:hover,
.funding-link:focus-visible {
  border-color: rgba(125, 211, 252, 0.65);
  transform: translateY(-1px);
  outline: none;
}

.funding-header h2 {
  margin: 0;
  font-size: clamp(1.55rem, 3vw, 2.5rem);
  letter-spacing: -0.05em;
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
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0 0 1.15rem;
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

.overview-card--budget {
  min-width: 0;
}

.budget-select-wrap {
  display: block;
  width: 100%;
}

.budget-select-wrap select {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.24);
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.68);
  color: #f8fafc;
  padding: 0.5rem 0.7rem;
  font-size: 0.76rem;
  letter-spacing: 0.04em;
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

.brief-panel {
  width: 100%;
  margin: 0 0 1.25rem;
  border-radius: 24px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(2, 6, 23, 0.82));
  border: 1px solid rgba(125, 211, 252, 0.2);
  box-shadow: 0 20px 44px rgba(2, 6, 23, 0.2);
  overflow: hidden;
}

.brief-header {
  padding: 1.25rem 1.25rem 0.5rem;
}

.brief-kicker {
  margin: 0 0 0.65rem;
  color: #7dd3fc;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1.5;
}

.brief-header h3 {
  margin: 0 0 0.5rem;
  font-size: clamp(1.4rem, 2.8vw, 2.35rem);
  line-height: 1.12;
  letter-spacing: -0.06em;
  color: #f8fafc;
}

.brief-meta {
  margin: 0;
  color: #bae6fd;
  font-size: 0.76rem;
  letter-spacing: 0.04em;
}

.brief-content {
  padding: 0 1.25rem 1.3rem;
  color: #e2e8f0;
}

.brief-section + .brief-section {
  margin-top: 1.2rem;
  padding-top: 1.1rem;
  border-top: 1px solid rgba(125, 211, 252, 0.14);
}

.brief-section h4 {
  margin: 0 0 0.8rem;
  color: #f8fafc;
  font-size: 1.05rem;
  letter-spacing: -0.02em;
}

.brief-section p,
.brief-section li {
  margin: 0;
  color: #dbeafe;
  font-size: 0.96rem;
  line-height: 1.7;
}

.brief-section p + p {
  margin-top: 0.7rem;
}

.brief-section ul {
  margin: 0.75rem 0 0;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.45rem;
}

.brief-section strong {
  color: #f8fafc;
}

.brief-cta {
  margin-top: 0.9rem;
  color: #7dd3fc;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.funding-grid {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  align-items: stretch;
}

.checkout-panel {
  width: 100%;
  border-radius: 24px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(10, 17, 27, 0.8));
  padding: 1rem;
  box-shadow: 0 14px 36px rgba(2, 6, 23, 0.2);
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  justify-content: center;
  max-width: 860px;
  margin: 0 auto;
  padding: 1.35rem 1.2rem;
  border-color: rgba(125, 211, 252, 0.22);
}

.checkout-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.15rem;
  padding-bottom: 0.4rem;
  border-bottom: 1px solid rgba(125, 211, 252, 0.12);
}

.checkout-kicker {
  margin: 0 0 0.2rem;
  font-size: 0.58rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.checkout-panel-header h3 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.3rem;
  letter-spacing: -0.03em;
}

.checkout-status-dot {
  display: inline-block;
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: radial-gradient(circle, #a7f3d0 0%, #34d399 70%, rgba(52, 211, 153, 0.2) 100%);
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.12);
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
#selected-bank,
#funding-instrument {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.9);
  color: #f8fafc;
  padding: 0.8rem 0.9rem;
  font-size: 1rem;
  transition: border-color 150ms ease, box-shadow 150ms ease, background 150ms ease;
  appearance: none;
}

#investor-name:focus,
#investment-amount:focus,
#selected-bank:focus,
#funding-instrument:focus {
  outline: none;
  border-color: rgba(125, 211, 252, 0.6);
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.14);
  background: rgba(15, 23, 42, 1);
}

.payment-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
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
  gap: 0.5rem;
}

.tier-label-row {
  color: #bae6fd;
  font-size: 0.62rem;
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

.funding-submit,
.secondary-submit {
  width: 100%;
  border-radius: 14px;
  padding: 0.8rem 1rem;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 700;
  cursor: pointer;
  transition: transform 150ms ease, border-color 150ms ease, box-shadow 150ms ease, opacity 150ms ease;
}

.funding-submit {
  border: 1px solid rgba(34, 211, 238, 0.35);
  background: linear-gradient(135deg, rgba(6, 182, 212, 0.28), rgba(14, 116, 144, 0.4));
  color: #f0fdff;
  box-shadow: 0 14px 32px rgba(14, 116, 144, 0.2);
}

.secondary-submit {
  border: 1px solid rgba(125, 211, 252, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #e0f2fe;
}

.funding-submit:hover,
.funding-submit:focus-visible,
.secondary-submit:hover,
.secondary-submit:focus-visible {
  transform: translateY(-1px);
  outline: none;
}

.funding-submit:disabled,
.secondary-submit:disabled {
  opacity: 0.72;
  cursor: wait;
  transform: none;
  box-shadow: none;
}

.confirmation-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 30;
  padding: 1rem;
}

.confirmation-card {
  width: min(100%, 520px);
  border-radius: 22px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(8, 17, 27, 0.96));
  border: 1px solid rgba(125, 211, 252, 0.22);
  box-shadow: 0 30px 80px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  padding: 1.2rem;
}

.confirmation-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.8rem;
}

.confirmation-kicker {
  margin: 0 0 0.3rem;
  color: #7dd3fc;
  font-size: 0.56rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.confirmation-header h3 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.4rem;
}

.confirmation-close {
  border: 1px solid rgba(125, 211, 252, 0.25);
  background: rgba(15, 23, 42, 0.7);
  color: #f8fafc;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 999px;
  cursor: pointer;
  transition: border-color 150ms ease, transform 150ms ease;
}

.confirmation-close:hover,
.confirmation-close:focus-visible {
  border-color: rgba(125, 211, 252, 0.65);
  transform: translateY(-1px);
  outline: none;
}

.confirmation-body {
  margin: 0 0 1rem;
  color: #dbeafe;
  line-height: 1.6;
}

.confirmation-body strong {
  color: #f8fafc;
}

.confirmation-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.confirmation-actions .funding-submit,
.confirmation-actions .secondary-submit {
  width: auto;
  min-width: 180px;
}

@media (max-width: 980px) {
  .boardroom-overview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .payment-form-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .boardroom-overview,
  .boardroom-metrics,
  .term-sheet-grid {
    grid-template-columns: 1fr;
  }

  .funding-shell {
    padding: 1.1rem 0.8rem 2rem;
  }

  .funding-funnel {
    padding: 1rem;
  }

  .checkout-panel-header {
    align-items: flex-start;
  }

  .confirmation-actions {
    flex-direction: column;
  }
}
</style>
