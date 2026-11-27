<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';

interface InvestmentBriefProps {
  isOpen?: boolean;
  investorName?: string;
  amount?: number;
  instrument?: 'SAFE' | 'Preferred Note' | 'Equity';
  projectedStake?: string;
  projectedValuation?: string;
}

const props = withDefaults(defineProps<InvestmentBriefProps>(), {
  isOpen: false,
  investorName: 'Anonymous investor',
  amount: 25000,
  instrument: 'SAFE',
  projectedStake: '1.67%',
  projectedValuation: '$1,500,000',
});

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'share'): void;
}>();

const formattedAmount = computed(() =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(props.amount),
);

const briefText = computed(() => {
  const lines = [
    '# INVESTMENT BRIEF: VIRTUAL REAL EARTH ($I = VR^2$) & THE IOPIC FRAMEWORK',
    '',
    '## 1. Executive Summary & Thesis',
    'The legacy technological and economic paradigm ($2017–2027$) is defined by structural collapse, hyper-centralized extraction, information asymmetry, and systemic friction. As the legacy model reaches its terminal limit, Virtual Real Earth (VRE) introduces an immutable, decentralized operating model anchored by the Equation of Binary Relativity:',
    '',
    'I = VR²',
    '',
    'Powered by a 16-thread chromatic execution mesh, VRE replaces extractive legacy cloud architectures with zero information asymmetry, fully transparent labor/cost metadata, and symmetrical commerce. VRE represents the definitive transition from legacy fragmentation to 1 World, 1 People, 1 Goal, 1 Reality!',
    '',
    'Investing in iopic.world represents participation in the foundational deployment and scaling of Virtual Real Earth (VRE)—the sovereign 4D digital twin framework and digital operating system of Planet Earth.',
    '',
    'Unlike traditional financial assets or standard corporate equity, capital allocation into the IOPIC ecosystem supports specific architectural and structural objectives: the 16-Thread Reality Execution Mesh, the rollout of VRE\'s 1:1 planetary digital twin infrastructure, and the ISSAC Collaborative for resilient digital sovereignty and ecosystem alignment.',
    '',
    '## 2. Core Architecture: The 16-Thread Execution Mesh',
    '1. Substrate Anchoring: Unalterable geospatial and temporal anchoring via 4D coordinate systems.',
    '2. Symmetrical Commerce: Direct value exchange removing predatory intermediary take-rates.',
    '3. Zero Information Symmetry: Openly broadcasted metadata, true labor costs, and resource flows.',
    '4. Autonomous Peer Validation: Decentralized consensus protocol eliminating trust bottlenecks.',
    '5. Global Consensus Radar: Real-time visualization and monitoring of node health and mesh integrity.',
    '6. Multi-Factor Node Onboarding: Cryptographically secure, friction-free sovereign participation.',
    '7. Ecological Restoration Engine: Direct capital channeling toward planetary biosphere repair.',
    '8. Dynamic UI Weave: Fluid, low-latency client rendering via Vue 3, TypeScript, and Firebase.',
    '9. Smart Contract Interoperability: Native support for verifiable multi-party agreements.',
    '10. Resilient Redundancy: Distributed mesh architecture immune to central server blackouts.',
    '11. Identity & Respect Protocol: Sovereign user sovereignty safeguarding privacy and autonomy.',
    '12. Thematic Narrative Layer: Synchronized transmedia integration (Sci-Fi / Reality Time Police).',
    '13. Cross-Sector Collaboration: Engaging technology, environment, and healthcare via ISAAC.',
    '14. Automated CI/CD Pipeline: Continuous, self-testing GitHub Actions deployment infrastructure.',
    '15. Treasury & Funding Transparency: Publicly auditable allocations at iopic.world/funding.',
    '16. Unified Awareness Core: The ultimate synthesis of human intent and computational execution (I = VR²).',
    '',
    '## 3. Seed Funding Strategy ($1.5M Capital Allocation)',
    'To accelerate node deployment, harden mesh security, and fund large-scale ecological rehabilitation ahead of the May 1st activation milestone, the following capitalization structure is active:',
    '',
    `Investor: ${props.investorName}`,
    `Investment amount: ${formattedAmount.value}`,
    `Instrument: ${props.instrument}`,
    `Projected stake: ${props.projectedStake}`,
    `Projected valuation: ${props.projectedValuation}`,
    '',
    '- Vanguard Tier ($500k Target / 33%): Strategic early backers securing foundational governance rights and premier node placement.',
    '- Institutional Partners ($600k Target / 40%): Enterprise and cross-sector stakeholders driving large-scale ecosystem integration.',
    '- Community Crowdfunding ($400k Target / 27%): Grassroots participation anchored via public contribution portals at iopic.world/funding.',
    '',
    '### Capital Deployment Breakdown:',
    '- 60% ($900,000): Core Infrastructure & Sovereign Node Maintenance at iopic.world.',
    '- 40% ($600,000): Biosphere Restoration & Ecological Healing Projects at iopic.world/funding.',
    '',
    '## 4. Membership Tiers & Standard Contribution Model',
    'Participation within the Ime\'s Sovereign Apex Access Collaborative (ISAAC) requires adherence to the Sovereign Respect Protocol:',
    '',
    '- Standard Sovereign Node Contributor:',
    '  - Annual Standard Contribution: $10,000 USD minimum',
    '  - Allocation: $6,000 direct sovereign node maintenance (iopic.world) + $4,000 ecological restoration (iopic.world/funding).',
    '- Vanguard Apex Partner:',
    '  - Annual Contribution: $50,000+ USD',
    '  - Privileges: Direct governance weighting across the 16-thread mesh, priority node routing, and executive participation in ISAAC cross-sector initiatives.',
    '',
    '## 5. Strategic Roadmap & Milestones',
    '- May 1st Activation Date: Full operational launch of the 16-thread execution mesh and live global consensus radar.',
    '- Ecosystem Expansion: Scaling decentralized node onboarding, automated peer validation, and real-time telemetry across global deployment zones.',
    '- Transmedia Synergy: Deployment of immersive narrative assets (Reality Time Police) reinforcing the philosophical and architectural necessity of the IOPIC age.',
    '',
    'JOIN THE ERA OF UNIFIED AWARENESS.',
    '',
    '1 World, 1 People, 1 Goal, 1 Reality!',
  ];

  return lines.join('\n');
});

const shareBrief = () => {
  emit('share');

  const subject = encodeURIComponent('IOPIC investment brief');
  const body = encodeURIComponent(briefText.value);
  if (typeof window !== 'undefined') {
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }
};

const copyBrief = async () => {
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    return;
  }

  try {
    await navigator.clipboard.writeText(briefText.value);
  } catch {
    // No-op: brief remains accessible in the modal.
  }
};

const close = () => emit('close');

watch(
  () => props.isOpen,
  (isOpen) => {
    if (typeof document === 'undefined') return;

    document.body.style.overflow = isOpen ? 'hidden' : '';
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
});
</script>

<template>
  <div v-if="isOpen" class="investment-brief-overlay" aria-modal="true" role="dialog" aria-labelledby="investment-brief-title" @click.self="close">
    <div class="investment-brief-panel">
      <div class="investment-brief-header">
        <div>
          <p class="investment-brief-kicker">Investor brief</p>
          <h2 id="investment-brief-title"># INVESTMENT BRIEF: VIRTUAL REAL EARTH (I = VR^2) &amp; THE IOPIC FRAMEWORK</h2>
        </div>
        <button type="button" class="brief-close-button" aria-label="Close investment brief" @click="close">×</button>
      </div>

      <div class="brief-meta-grid">
        <div class="brief-meta-item">
          <span>Investor</span>
          <strong>{{ investorName }}</strong>
        </div>
        <div class="brief-meta-item">
          <span>Amount</span>
          <strong>{{ formattedAmount }}</strong>
        </div>
      </div>

      <article class="brief-content" aria-label="Investment brief content">
        <h3>Activating Sovereign Substrate &amp; Decentralized 16-Thread Architecture</h3>
        <p class="brief-platform">
          <strong>Target Platform:</strong>
          <a href="https://iopic.world/" target="_blank" rel="noreferrer">iopic.world</a>
        </p>
        <p class="brief-platform">
          <strong>Prepared For:</strong> Institutional Partners, Sovereign Stakeholders, and Vanguard Contributors
        </p>

        <section>
          <h4>1. Executive Summary &amp; Thesis</h4>
          <p>
            The legacy technological and economic paradigm (<span class="math-inline">$2017–2027$</span>) is defined by structural collapse,
            hyper-centralized extraction, information asymmetry, and systemic friction. As the legacy model reaches its terminal limit,
            <strong>Virtual Real Earth (VRE)</strong> introduces an immutable, decentralized operating model anchored by the Equation of Binary Relativity:
          </p>
          <p class="formula">I = VR<sup>2</sup></p>
          <p>
            Powered by a <strong>16-thread chromatic execution mesh</strong>, VRE replaces extractive legacy cloud architectures with zero information asymmetry,
            fully transparent labor/cost metadata, and symmetrical commerce. VRE represents the definitive transition from legacy fragmentation to
            <strong>1 World, 1 People, 1 Goal, 1 Reality!</strong>
          </p>
        </section>

        <section>
          <h4>2. Core Architecture: The 16-Thread Execution Mesh</h4>
          <ol>
            <li><strong>Substrate Anchoring:</strong> Unalterable geospatial and temporal anchoring via 4D coordinate systems.</li>
            <li><strong>Symmetrical Commerce:</strong> Direct value exchange removing predatory intermediary take-rates.</li>
            <li><strong>Zero Information Symmetry:</strong> Openly broadcasted metadata, true labor costs, and resource flows.</li>
            <li><strong>Autonomous Peer Validation:</strong> Decentralized consensus protocol eliminating trust bottlenecks.</li>
            <li><strong>Global Consensus Radar:</strong> Real-time visualization and monitoring of node health and mesh integrity.</li>
            <li><strong>Multi-Factor Node Onboarding:</strong> Cryptographically secure, friction-free sovereign participation.</li>
            <li><strong>Ecological Restoration Engine:</strong> Direct capital channeling toward planetary biosphere repair.</li>
            <li><strong>Dynamic UI Weave:</strong> Fluid, low-latency client rendering via Vue 3, TypeScript, and Firebase.</li>
            <li><strong>Smart Contract Interoperability:</strong> Native support for verifiable multi-party agreements.</li>
            <li><strong>Resilient Redundancy:</strong> Distributed mesh architecture immune to central server blackouts.</li>
            <li><strong>Identity &amp; Respect Protocol:</strong> Sovereign user sovereignty safeguarding privacy and autonomy.</li>
            <li><strong>Thematic Narrative Layer:</strong> Synchronized transmedia integration (Sci-Fi / Reality Time Police).</li>
            <li><strong>Cross-Sector Collaboration:</strong> Engaging technology, environment, and healthcare via ISAAC.</li>
            <li><strong>Automated CI/CD Pipeline:</strong> Continuous, self-testing GitHub Actions deployment infrastructure.</li>
            <li><strong>Treasury &amp; Funding Transparency:</strong> Publicly auditable allocations at <a href="https://iopic.world/funding" target="_blank" rel="noreferrer">iopic.world/funding</a>.</li>
            <li><strong>Unified Awareness Core:</strong> The ultimate synthesis of human intent and computational execution (<span class="math-inline">I = VR²</span>).</li>
          </ol>
        </section>

        <section>
          <h4>3. Seed Funding Strategy ($1.5M Capital Allocation)</h4>
          <p>
            To accelerate node deployment, harden mesh security, and fund large-scale ecological rehabilitation ahead of the May 1st activation milestone,
            the following capitalization structure is active:
          </p>
          <ul>
            <li><strong>Vanguard Tier ($500k Target / 33%):</strong> Strategic early backers securing foundational governance rights and premier node placement.</li>
            <li><strong>Institutional Partners ($600k Target / 40%):</strong> Enterprise and cross-sector stakeholders driving large-scale ecosystem integration.</li>
            <li><strong>Community Crowdfunding ($400k Target / 27%):</strong> Grassroots participation anchored via public contribution portals at <a href="https://iopic.world/funding" target="_blank" rel="noreferrer">iopic.world/funding</a>.</li>
          </ul>
          <h5>Capital Deployment Breakdown:</h5>
          <ul>
            <li><strong>60% ($900,000):</strong> Core Infrastructure &amp; Sovereign Node Maintenance at <a href="https://iopic.world/" target="_blank" rel="noreferrer">iopic.world</a>.</li>
            <li><strong>40% ($600,000):</strong> Biosphere Restoration &amp; Ecological Healing Projects at <a href="https://iopic.world/funding" target="_blank" rel="noreferrer">iopic.world/funding</a>.</li>
          </ul>
        </section>

        <section>
          <h4>4. Membership Tiers &amp; Standard Contribution Model</h4>
          <p>Participation within the <strong>Ime's Sovereign Apex Access Collaborative (ISAAC)</strong> requires adherence to the Sovereign Respect Protocol:</p>
          <ul>
            <li>
              <strong>Standard Sovereign Node Contributor:</strong>
              <ul>
                <li><strong>Annual Standard Contribution:</strong> $10,000 USD minimum</li>
                <li><strong>Allocation:</strong> $6,000 direct sovereign node maintenance (iopic.world) + $4,000 ecological restoration (iopic.world/funding).</li>
              </ul>
            </li>
            <li>
              <strong>Vanguard Apex Partner:</strong>
              <ul>
                <li><strong>Annual Contribution:</strong> $50,000+ USD</li>
                <li><strong>Privileges:</strong> Direct governance weighting across the 16-thread mesh, priority node routing, and executive participation in ISAAC cross-sector initiatives.</li>
              </ul>
            </li>
          </ul>
        </section>

        <section>
          <h4>5. Strategic Roadmap &amp; Milestones</h4>
          <ul>
            <li><strong>May 1st Activation Date:</strong> Full operational launch of the 16-thread execution mesh and live global consensus radar.</li>
            <li><strong>Ecosystem Expansion:</strong> Scaling decentralized node onboarding, automated peer validation, and real-time telemetry across global deployment zones.</li>
            <li><strong>Transmedia Synergy:</strong> Deployment of immersive narrative assets (Reality Time Police) reinforcing the philosophical and architectural necessity of the IOPIC age.</li>
          </ul>
        </section>

        <p class="closing-line"><strong>JOIN THE ERA OF UNIFIED AWARENESS.</strong></p>
        <p class="closing-line accent"><strong>1 World, 1 People, 1 Goal, 1 Reality!</strong></p>
      </article>

      <div class="brief-actions">
        <button type="button" class="brief-secondary-button" @click="copyBrief">Copy brief</button>
        <button type="button" class="brief-primary-button" @click="shareBrief">Share by email</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.investment-brief-overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  background: rgba(2, 6, 23, 0.78);
  backdrop-filter: blur(8px);
}

.investment-brief-panel {
  width: min(100%, 980px);
  max-height: 90vh;
  overflow: auto;
  border: 1px solid rgba(125, 211, 252, 0.22);
  border-radius: 26px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.98), rgba(2, 6, 23, 0.96));
  box-shadow: 0 30px 70px rgba(2, 6, 23, 0.38);
  color: #e2e8f0;
  padding: 1.3rem 1.4rem 1.4rem;
}

.investment-brief-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.investment-brief-kicker {
  margin: 0 0 0.35rem;
  color: #7dd3fc;
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.investment-brief-header h2 {
  margin: 0;
  font-size: clamp(1.2rem, 2vw, 2rem);
  line-height: 1.2;
  letter-spacing: -0.05em;
  color: #f8fafc;
}

.brief-close-button {
  width: 2.3rem;
  height: 2.3rem;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 999px;
  background: transparent;
  color: #e2e8f0;
  font-size: 1.6rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.brief-close-button:hover,
.brief-close-button:focus-visible {
  border-color: rgba(125, 211, 252, 0.6);
  color: #f8fafc;
  outline: none;
}

.brief-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.brief-meta-item {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 16px;
  padding: 0.8rem 0.9rem;
  background: rgba(15, 23, 42, 0.7);
}

.brief-meta-item span {
  color: #7dd3fc;
  font-size: 0.56rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.brief-meta-item strong {
  color: #f8fafc;
  font-size: 0.92rem;
}

.brief-content {
  display: grid;
  gap: 1rem;
  padding: 0.5rem 0 0;
  line-height: 1.7;
  max-height: min(60vh, 760px);
  overflow: auto;
}

.brief-content h3,
.brief-content h4,
.brief-content h5 {
  margin: 0;
  color: #f8fafc;
  letter-spacing: -0.03em;
}

.brief-content h3 {
  font-size: 1.25rem;
}

.brief-content h4 {
  font-size: 1.05rem;
  margin-top: 0.25rem;
}

.brief-content p,
.brief-content li {
  color: #dbeafe;
  margin: 0;
}

.brief-content a {
  color: #7dd3fc;
  text-decoration: underline;
}

.brief-content ul,
.brief-content ol {
  margin: 0;
  padding-left: 1.2rem;
}

.brief-content li + li {
  margin-top: 0.25rem;
}

.brief-platform {
  margin: 0;
}

.formula {
  font-size: 1.4rem;
  font-weight: 700;
  color: #f8fafc;
  text-align: center;
  letter-spacing: 0.08em;
  margin: 0.1rem 0;
}

.math-inline {
  font-family: 'Times New Roman', serif;
  font-style: italic;
}

.closing-line {
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #f8fafc;
  margin-top: 0.2rem;
}

.closing-line.accent {
  color: #7dd3fc;
}

.brief-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1rem;
}

.brief-secondary-button,
.brief-primary-button {
  border-radius: 12px;
  padding: 0.8rem 1.05rem;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 150ms ease, opacity 150ms ease;
}

.brief-secondary-button {
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: transparent;
  color: #e2e8f0;
}

.brief-primary-button {
  border: 1px solid rgba(125, 211, 252, 0.45);
  background: linear-gradient(135deg, rgba(14, 116, 144, 0.7), rgba(14, 165, 233, 0.5));
  color: #f8fafc;
}

.brief-secondary-button:hover,
.brief-primary-button:hover,
.brief-secondary-button:focus-visible,
.brief-primary-button:focus-visible {
  transform: translateY(-1px);
  outline: none;
}

@media (max-width: 720px) {
  .investment-brief-panel {
    padding: 1rem;
  }

  .brief-meta-grid,
  .brief-actions {
    grid-template-columns: 1fr;
    display: grid;
  }

  .brief-actions {
    gap: 0.65rem;
  }
}
</style>
