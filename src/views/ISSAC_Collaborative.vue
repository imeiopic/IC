<template>
  <section class="issac-page" aria-label="ISSAC Collaborative charter">
    <div
      v-if="isSplashVisible"
      class="issac-splash"
      :class="{ 'issac-splash-exiting': isSplashExiting }"
      aria-live="polite"
    >
      <div class="issac-splash-glow"></div>
      <img
        :src="gcvreImage"
        alt="Global Council for the Virtual Real Earth"
        class="issac-splash-image"
        @load="handleSplashImageLoad"
        @error="handleSplashImageError"
      />
      <div class="issac-splash-copy">
        <span class="issac-splash-kicker">ISSAC Collaborative</span>
        <h2>Synchronizing the Planetary Signal</h2>
        <div class="issac-splash-progress" aria-hidden="true">
          <span class="issac-splash-progress-bar"></span>
        </div>
      </div>
    </div>

    <div class="issac-shell" :class="{ 'issac-shell-ready': !isSplashVisible }">
      <header class="issac-header">
        <p class="eyebrow">ISSAC Collaborative</p>
        <h1>Global Council for the Virtual Real Earth</h1>
        <p class="motto">"1 World, 1 People, 1 Goal, 1 Reality"</p>
        <p class="subtitle">Establishing the governance and operational framework for the iopic.world ecosystem.</p>
      </header>

      <main class="issac-body">
        <nav class="article-tabs" aria-label="ISSAC article navigation">
          <button
            v-for="tab in articleTabs"
            :key="tab.id"
            type="button"
            class="tab-button"
            :class="{ active: activeArticle === tab.id }"
            @click="activeArticle = tab.id"
          >
            {{ tab.label }}
          </button>
        </nav>

        <section v-if="activeArticle === 'preamble'" class="card intro-card">
          <p class="section-kicker">Preamble</p>
          <p>
            We, the convening leaders across technology, environmental science, healthcare, and planetary
            governance, recognize that the legacy paradigms of extractive growth and fragmented digital
            infrastructure have reached their absolute limits. To heal the planet, eliminate friction, and
            align human action with the Earth’s natural cadence, we establish the
            <strong>ISSAC Collaborative</strong>.
          </p>
          <p>
            This charter sets forth the binding principles, structural commitments, and operational
            protocols required to transition global systems toward sovereign, closed-loop sustainability
            under the <strong>iopic.world</strong> framework.
          </p>
        </section>

        <section v-else-if="activeArticle === 'article-i'" class="card">
          <div class="section-header">
            <p class="section-kicker">Article I</p>
            <h2>Mission &amp; Purpose</h2>
          </div>
          <p>
            The <strong>ISSAC Collaborative</strong> serves as the supreme cross-sector steering body for the
            <strong>Virtual Real Earth (VRE)</strong> ecosystem. Our shared objective is to transition global
            operations from extractive fragmentation to a synchronized, 16-thread computational mesh that
            protects the biosphere and empowers every human as a stakeholding member.
          </p>
          <ul class="feature-list">
            <li><strong>Ecosystem Alignment:</strong> Bridging physical infrastructure and digital networks to operate at a 1:1 planetary scale.</li>
            <li><strong>Closed-Loop Equilibrium:</strong> Ensuring every technological and economic intervention restores rather than depletes natural systems.</li>
            <li><strong>Unmediated Dignity:</strong> Fostering peer-to-peer structures that eliminate artificial friction and honor the dignity of all life.</li>
          </ul>
        </section>

        <section v-else-if="activeArticle === 'article-ii'" class="card">
          <div class="section-header">
            <p class="section-kicker">Article II</p>
            <h2>Core Pillars of Collaboration</h2>
          </div>
          <p>
            The collaborative operates across three essential impact pillars, ensuring every supported initiative
            remains directly aligned with healthcare, welfare, and humanitarian logistics outcomes.
          </p>

          <div class="pillar-grid">
            <article v-for="pillar in pillars" :key="pillar.title" class="pillar-card">
              <span class="pillar-index">{{ pillar.index }}</span>
              <h3>{{ pillar.title }}</h3>
              <ul>
                <li v-for="(item, index) in pillar.items" :key="`${pillar.title}-${index}`">{{ item }}</li>
              </ul>
            </article>
          </div>
        </section>

        <section v-else-if="activeArticle === 'article-iii'" class="card">
          <div class="section-header">
            <p class="section-kicker">Article III</p>
            <h2>Grant Qualification &amp; Disbursement Rules</h2>
          </div>
          <div class="rule-tabs" aria-label="Grant rules sub tabs">
            <button
              v-for="(rule, index) in grantRules"
              :key="rule.title"
              type="button"
              class="subtab-button"
              :class="{ active: activeRule === index }"
              @click="activeRule = index"
            >
              {{ rule.kicker }}
            </button>
          </div>

          <div v-if="selectedRule" class="rule-panel">
            <span class="rule-kicker">{{ selectedRule.kicker }}</span>
            <h3>{{ selectedRule.title }}</h3>
            <p class="rule-summary">{{ selectedRule.summary }}</p>
            <ul>
              <li v-for="(item, index) in selectedRule.items" :key="`${selectedRule.title}-${index}`">{{ item }}</li>
            </ul>
          </div>
        </section>

        <section v-else-if="activeArticle === 'article-iv'" class="card">
          <div class="section-header">
            <p class="section-kicker">Article IV</p>
            <h2>Governance &amp; Decision-Making</h2>
          </div>
          <ul class="governance-list">
            <li v-for="item in governance" :key="item.title">
              <strong>{{ item.title }}:</strong> {{ item.copy }}
            </li>
          </ul>
        </section>

        <section v-else-if="activeArticle === 'membership'" class="card">
          <div class="section-header">
            <p class="section-kicker">Section 1</p>
            <h2>Membership Tiers &amp; Financial Contribution</h2>
          </div>
          <p>
            Participation in the <strong>ISSAC Collaborative</strong> requires a firm commitment to
            closed-loop sustainability, technological transparency, and sovereign digital infrastructure.
            To ensure dedicated stakeholder alignment, membership is structured around a baseline financial
            contribution.
          </p>

          <div class="tier-grid">
            <article v-for="tier in membershipTiers" :key="tier.name" class="tier-card">
              <span class="tier-badge">{{ tier.label }}</span>
              <h3>{{ tier.name }}</h3>
              <p class="tier-cost">{{ tier.cost }}</p>
              <p class="tier-copy">{{ tier.scope }}</p>
              <ul>
                <li v-for="(item, idx) in tier.details" :key="`${tier.name}-${idx}`">{{ item }}</li>
              </ul>
            </article>
          </div>
        </section>

        <section v-else-if="activeArticle === 'onboarding'" class="card">
          <div class="section-header">
            <p class="section-kicker">Section 2</p>
            <h2>Onboarding &amp; Self-Validation Protocol</h2>
          </div>
          <p>
            To maintain peer-to-peer equilibrium and prevent extractive legacy interference, all prospective
            participants must undergo the collaborative onboarding sequence:
          </p>
          <ol class="protocol-list">
            <li v-for="step in onboardingSteps" :key="step.title">
              <strong>{{ step.title }}:</strong> {{ step.copy }}
            </li>
          </ol>
        </section>

        <section v-else-if="activeArticle === 'standards'" class="card">
          <div class="section-header">
            <p class="section-kicker">Section 3</p>
            <h2>Interaction &amp; Governance Standards</h2>
          </div>
          <ul class="governance-list enhanced">
            <li v-for="standard in interactionStandards" :key="standard.title">
              <strong>{{ standard.title }}:</strong> {{ standard.copy }}
            </li>
          </ul>
        </section>
      </main>

      <div class="join-action-wrap">
        <button type="button" class="exit-vre-button" @click="goToVreHome">
          Enter the VRE
        </button>
        <button type="button" class="join-issac-button" @click="goToJoinFlow">
          Join ISSAC Collaborative
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import gcvreImage from '@/assets/images/gcvre.jpg';

const router = useRouter();
const isSplashVisible = ref(true);
const isSplashExiting = ref(false);
let splashTimeoutId: number | undefined;
let splashExitTimeoutId: number | undefined;

const finalizeSplash = () => {
  if (splashTimeoutId !== undefined) {
    window.clearTimeout(splashTimeoutId);
  }

  if (splashExitTimeoutId !== undefined) {
    window.clearTimeout(splashExitTimeoutId);
  }

  splashTimeoutId = window.setTimeout(() => {
    isSplashExiting.value = true;
    splashExitTimeoutId = window.setTimeout(() => {
      isSplashVisible.value = false;
    }, 700);
  }, 3600);
};

const handleSplashImageLoad = () => {
  finalizeSplash();
};

const handleSplashImageError = () => {
  isSplashExiting.value = true;

  if (splashExitTimeoutId !== undefined) {
    window.clearTimeout(splashExitTimeoutId);
  }

  splashExitTimeoutId = window.setTimeout(() => {
    isSplashVisible.value = false;
  }, 350);
};

onMounted(() => {
  if (document.readyState === 'complete') {
    finalizeSplash();
  }
});

onBeforeUnmount(() => {
  if (splashTimeoutId !== undefined) {
    window.clearTimeout(splashTimeoutId);
  }

  if (splashExitTimeoutId !== undefined) {
    window.clearTimeout(splashExitTimeoutId);
  }
});

const goToVreHome = async () => {
  try {
    await router.push({ name: 'home' });
  } catch {
    await router.push('/');
  }
};

const goToJoinFlow = async () => {
  try {
    await router.push({ name: 'JoinISSACCollaborative' });
  } catch {
    await router.push('/join-issac-collaborative');
  }
};

const articleTabs = [
  { id: 'preamble', label: 'Preamble' },
  { id: 'article-i', label: 'Article I' },
  { id: 'article-ii', label: 'Article II' },
  { id: 'article-iii', label: 'Article III' },
  { id: 'article-iv', label: 'Article IV' },
  { id: 'membership', label: 'Section 1' },
  { id: 'onboarding', label: 'Section 2' },
  { id: 'standards', label: 'Section 3' },
] as const;

const activeArticle = ref<'preamble' | 'article-i' | 'article-ii' | 'article-iii' | 'article-iv' | 'membership' | 'onboarding' | 'standards'>('preamble');
const activeRule = ref(0);

const selectedRule = computed(() => grantRules[activeRule.value] ?? grantRules[0]);

const pillars = [
  {
    index: 'I',
    title: 'Universal Healthcare & Primary Infrastructure',
    items: [
      'Demonstrate how requested capital expands baseline care delivery, public health coverage, and essential infrastructure access.',
      'Verify that investments improve access, prevention, and continuity of care for communities at the edge of service delivery.',
    ],
  },
  {
    index: 'II',
    title: 'Social Welfare Safety Nets & Climate-Shock Stipends',
    items: [
      'Show direct links between funding and household resilience, emergency stipends, and social protection during climate or economic shocks.',
      'Prioritize resources that reduce vulnerability and prevent cascading deprivation within affected communities.',
    ],
  },
  {
    index: 'III',
    title: 'Global Humanitarian Logistics & Cold-Chain Supply',
    items: [
      'Anchor proposed activity to the movement of life-saving materials, logistics systems, and cold-chain infrastructure.',
      'Track operational impact through real-time flow, delivery integrity, and equitable distribution outcomes.',
    ],
  },
];

const grantRules = [
  {
    kicker: 'Rule 1',
    title: 'Dual-Impact Qualification & Alignment (I = VR^2)',
    summary:
      'Every grant application must prove direct alignment with the system equilibrium equation by showing how capital bridges virtual intent with physical planetary reality.',
    items: [
      'Verification Standard: the application must articulate how the requested capital produces measurable real-world impact.',
      'Pillar Classification: projects must fit strictly within one of the three IOWB pillars above.',
      'Impact Discipline: grant requests must link to specific, auditable delivery outcomes rather than broad institutional narratives.',
    ],
  },
  {
    kicker: 'Rule 2',
    title: 'Sovereign Node Vouching & Trust Tiers',
    summary:
      'Applicant entities or regional nodes require peer-vouching from at least two accredited sovereign nodes within the ISSAC network.',
    items: [
      'Two-node endorsement is the minimum threshold for capital qualification and routing through the collaborative mesh.',
      'Annual maintenance remains $6,000 for node upkeep and $4,000 for ecological restoration, with Vanguard Tier participation beginning at $50,000+.',
      'Trust-tier status unlocks priority grant routing and governance visibility for high-capacity regional networks.',
    ],
  },
  {
    kicker: 'Rule 3',
    title: '16-Thread Execution & Transparent Tracking',
    summary:
      'Grants are unlocked through the 16-thread computational mesh with transparent milestone-based tranches and anti-leakage auditing.',
    items: [
      'Milestone-Locked Tranches: funding is released in structured stages rather than lump-sum transfers.',
      '16-Thread Mesh: execution spans MAN Identity, EARTH Geospatial, Synchronous Temporal, and Hash Verification strata.',
      'Anti-Leakage Auditing: every transaction is cryptographically timestamped and anchored to the VRE ledger.',
    ],
  },
];

const governance = [
  {
    title: 'Equitable Representation',
    copy:
      'The Collaborative brings together vanguard leaders from technology, ecology, and public health without regard to legacy geopolitical boundaries.',
  },
  {
    title: 'The Respect Protocol',
    copy:
      'All collaborative decisions, technical integrations, and policy shifts must pass verification against the core ethos of mutual respect and ecological preservation.',
  },
  {
    title: 'Adaptive Evolution',
    copy:
      'The framework remains dynamic, capable of scaling seamlessly as humanity transitions deeper into the Virtual Real Era.',
  },
];

const membershipTiers = [
  {
    label: 'Standard',
    name: 'Sovereign Node Standing',
    cost: '$6,000 USD Network Maintenance + $4,000 USD Ecological Restoration',
    scope:
      'Maintains active collaboration standing and qualifies applicants for continuous operational support through the ISSAC mesh at iopic.world and funding routes at iopic.world/funding.',
    details: [
      '$6,000 USD for network maintenance and sovereign infrastructure at iopic.world.',
      '$4,000 USD for ecological restoration and urgent community stabilization at iopic.world/funding.',
    ],
  },
  {
    label: 'Vanguard',
    name: 'Vanguard Tier Participation',
    cost: '$50,000+ USD',
    scope:
      'Unlocks priority multi-thread grant routing, elevated governance visibility, and faster capital release pathways for larger-scale humanitarian and healthcare interventions.',
    details: [
      'Priority multi-thread grant routing through the 16-thread operational mesh.',
      'Expanded influence in capital allocation, regional validation, and implementation governance.',
    ],
  },
];

const onboardingSteps = [
  {
    title: 'Identity & Sovereign Vouching',
    copy:
      'Prospective applicants must present a verified organizational profile and secure endorsement from at least two accredited sovereign nodes within the ISSAC network.',
  },
  {
    title: 'Qualification & Pillar Alignment',
    copy:
      'Project proposals are screened against the $I = VR^2$ standard and assigned strictly to one of the three IOWB core pillars.',
  },
  {
    title: 'Milestone-Locked Funding Release',
    copy:
      'Approved grants unlock through the 16-thread computational mesh, with each tranche routed to measurable field impact and audited ledger anchoring.',
  },
];

const interactionStandards = [
  {
    title: 'The Respect Protocol',
    copy:
      'All collaborative proposals, technical code commits, and cross-sector working group outputs must pass peer review ensuring they protect and sustain the ecosystem rather than depleting it.',
  },
  {
    title: 'Asynchronous Mesh Contribution',
    copy:
      'Working groups interact primarily through decentralized documentation repositories and scheduled synchronization sprints, mirroring the 16-thread execution model.',
  },
  {
    title: 'Transparency & Openness',
    copy:
      'All governance decisions, resource allocations, and roadmap milestones are recorded immutably to uphold complete trust across the network.',
  },
];
</script>

<style scoped>
:global(body) {
  margin: 0;
  background: #040816;
  font-family: Inter, 'Segoe UI', sans-serif;
}

.issac-page {
  position: relative;
  min-height: 100vh;
  background:
    radial-gradient(circle at top, rgba(78, 125, 255, 0.22), transparent 23%),
    radial-gradient(circle at bottom right, rgba(18, 201, 168, 0.14), transparent 22%),
    linear-gradient(180deg, #040816 0%, #071321 28%, #020b12 100%);
  color: #ecf7ff;
  padding: 48px 18px 80px;
  overflow: hidden;
}

.issac-splash {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at center, rgba(8, 17, 26, 0.55), rgba(1, 6, 14, 0.9) 58%),
    rgba(2, 8, 18, 0.9);
  backdrop-filter: blur(10px);
  animation: splash-in 1.4s cubic-bezier(0.19, 1, 0.22, 1) forwards;
  overflow: hidden;
  opacity: 1;
  transition: opacity 0.7s ease, filter 0.7s ease;
}

.issac-splash-exiting {
  opacity: 0;
  filter: blur(16px) brightness(0.88);
}

.issac-splash::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 0%, rgba(125, 211, 252, 0.14) 18%, rgba(255, 255, 255, 0.12) 50%, rgba(125, 211, 252, 0.1) 82%, transparent 100%);
  transform: translateX(-120%);
  animation: vignette-sweep 3.1s ease-out forwards;
  pointer-events: none;
}

.issac-splash-glow {
  position: absolute;
  inset: 8% 14% 10%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(125, 211, 252, 0.48), rgba(12, 18, 29, 0));
  filter: blur(52px);
  transform: scale(1.25);
}

.issac-splash-image {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 0;
  object-fit: cover;
  box-shadow: none;
  transform-origin: center;
  animation: image-breathe 3s ease-in-out infinite alternate;
  filter: saturate(1.15) brightness(0.72) contrast(1.08);
}

.issac-splash-copy {
  position: absolute;
  bottom: 16vh;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1;
  display: grid;
  justify-items: center;
  text-align: center;
  animation: text-reveal 1.5s ease-out both;
}

.issac-splash-kicker {
  display: inline-block;
  margin-bottom: 0.7rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid rgba(125, 211, 252, 0.45);
  border-radius: 999px;
  background: rgba(12, 18, 29, 0.58);
  color: #bfeeff;
  font-size: 0.72rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  box-shadow: 0 0 16px rgba(125, 211, 252, 0.15);
}

.issac-splash-copy h2 {
  margin: 0;
  font-size: clamp(1.2rem, 2vw, 2rem);
  letter-spacing: -0.04em;
  color: #f2fbff;
  text-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
}

.issac-splash-progress {
  width: min(240px, 52vw);
  height: 4px;
  margin-top: 1rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.24);
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(125, 211, 252, 0.15);
}

.issac-splash-progress-bar {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #67e8f9, #a5f3fc, #7dd3fc);
  transform-origin: left center;
  animation: loading-bar 2.8s ease-in-out forwards;
}

.issac-shell {
  position: relative;
  z-index: 1;
  max-width: 1100px;
  margin: 0 auto;
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.8s ease, transform 0.8s ease;
}

.issac-shell-ready {
  opacity: 1;
  transform: translateY(0);
}

.issac-header {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(122, 177, 255, 0.25);
  border-radius: 28px;
  background: linear-gradient(135deg, rgba(8, 14, 27, 0.9), rgba(10, 18, 28, 0.7));
  box-shadow: 0 28px 70px rgba(2, 6, 23, 0.45);
  padding: 26px 28px 24px;
}

.issac-header::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 18% 18%, rgba(87, 178, 255, 0.16), transparent 26%);
  pointer-events: none;
}

.eyebrow,
.section-kicker,
.motto,
.subtitle,
.issac-header > * {
  position: relative;
  z-index: 1;
}

.eyebrow {
  margin: 0;
  color: #8bdcff;
  letter-spacing: 0.22em;
  font-size: 0.74rem;
  text-transform: uppercase;
}

h1 {
  margin: 12px 0 12px;
  font-size: clamp(2.6rem, 5vw, 5rem);
  line-height: 0.94;
  letter-spacing: -0.08em;
  text-transform: uppercase;
  color: #f7fbff;
  text-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
}

.motto {
  margin: 0;
  color: #d9f7ff;
  font-size: clamp(1.2rem, 2vw, 1.9rem);
  letter-spacing: -0.03em;
  font-weight: 700;
}

.subtitle {
  margin: 10px 0 0;
  color: #afcfe6;
  font-size: 1rem;
  line-height: 1.8;
}

.issac-body {
  display: grid;
  gap: 22px;
  margin-top: 28px;
}

.article-tabs,
.rule-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tab-button,
.subtab-button {
  appearance: none;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(9, 19, 29, 0.75);
  color: #dfeaf6;
  border-radius: 999px;
  padding: 0.7rem 1rem;
  font: inherit;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
}

.tab-button.active,
.subtab-button.active {
  background: linear-gradient(135deg, rgba(14, 116, 144, 0.9), rgba(8, 47, 73, 0.9));
  border-color: rgba(125, 211, 252, 0.7);
  color: #f1fbff;
  box-shadow: 0 8px 20px rgba(34, 211, 238, 0.18);
}

.tab-button:hover,
.subtab-button:hover {
  transform: translateY(-1px);
  border-color: rgba(125, 211, 252, 0.5);
}

.rule-panel {
  margin-top: 18px;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 18px;
  background: rgba(6, 13, 22, 0.8);
  padding: 18px;
}

.join-action-wrap {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 2rem;
}

.exit-vre-button,
.join-issac-button {
  appearance: none;
  border-radius: 999px;
  padding: 1rem 2rem;
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.exit-vre-button {
  border: 1px solid rgba(168, 85, 247, 0.7);
  background: linear-gradient(180deg, rgba(91, 33, 182, 0.8), rgba(48, 16, 94, 0.9));
  color: #f5ecff;
  box-shadow: 0 14px 28px rgba(168, 85, 247, 0.16);
}

.join-issac-button {
  border: 1px solid rgba(103, 232, 249, 0.7);
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.8), rgba(8, 47, 73, 0.9));
  color: white;
  box-shadow: 0 14px 28px rgba(34, 211, 238, 0.16);
}

.exit-vre-button:hover,
.join-issac-button:hover {
  transform: translateY(-1px);
}

.card {
  background: rgba(12, 18, 29, 0.82);
  border: 1px solid rgba(135, 198, 255, 0.18);
  border-radius: 24px;
  padding: 24px 24px 26px;
  box-shadow: 0 18px 40px rgba(2, 6, 23, 0.2);
}

.intro-card {
  background: linear-gradient(180deg, rgba(12, 18, 29, 0.88), rgba(8, 14, 23, 0.82));
}

.section-header {
  display: grid;
  gap: 8px;
}

.section-kicker {
  margin: 0;
  color: #8bdcff;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

h2 {
  margin: 0;
  color: #f3fbff;
  font-size: clamp(1.5rem, 2.2vw, 2.4rem);
  letter-spacing: -0.05em;
}

p,
li {
  color: #dfeaf6;
  line-height: 1.8;
  font-size: 1.02rem;
}

p {
  margin: 16px 0 0;
}

strong {
  color: #f4fbff;
}

.feature-list,
.governance-list,
.pillar-card ul {
  margin: 18px 0 0;
  padding-left: 22px;
}

.feature-list li,
.governance-list li,
.pillar-card li {
  margin-top: 10px;
}

.pillar-grid,
.rule-grid,
.tier-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 18px;
}

.pillar-card,
.rule-card,
.tier-card {
  border: 1px solid rgba(128, 202, 255, 0.18);
  border-radius: 18px;
  background: rgba(6, 13, 22, 0.8);
  padding: 18px 18px 16px;
}

.pillar-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(79, 173, 255, 0.22), rgba(33, 194, 186, 0.12));
  border: 1px solid rgba(139, 220, 255, 0.4);
  color: #dffaff;
  font-weight: 800;
  margin-bottom: 12px;
}

.pillar-card h3,
.rule-card h3,
.tier-card h3 {
  margin: 0;
  color: #f6fbff;
  font-size: 1.15rem;
  letter-spacing: -0.03em;
}

.rule-kicker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  background: rgba(125, 211, 252, 0.1);
  border: 1px solid rgba(125, 211, 252, 0.28);
  color: #dff5ff;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  margin-bottom: 12px;
}

.rule-summary {
  margin-top: 12px;
  color: #dfeaf6;
}

.rule-card ul {
  margin: 16px 0 0;
  padding-left: 22px;
}

.rule-card li {
  margin-top: 10px;
}

.tier-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  background: rgba(125, 211, 252, 0.11);
  border: 1px solid rgba(125, 211, 252, 0.28);
  color: #dff5ff;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  margin-bottom: 12px;
}

.tier-cost {
  margin: 12px 0 0;
  color: #8bdcff;
  font-weight: 700;
  font-size: 1.05rem;
}

.tier-copy {
  margin: 12px 0 0;
  color: #dfeaf6;
}

.protocol-list {
  margin: 18px 0 0;
  padding-left: 20px;
}

.protocol-list li {
  margin-top: 10px;
  line-height: 1.8;
}

.governance-list {
  list-style: none;
  padding-left: 0;
}

.governance-list li {
  position: relative;
  padding-left: 18px;
  margin-top: 14px;
}

.governance-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: #84d8ff;
}

.governance-list.enhanced {
  margin-top: 18px;
}

@keyframes splash-in {
  0% {
    opacity: 0;
    transform: scale(1.12);
  }
  35% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes splash-exit {
  0% {
    opacity: 1;
    filter: blur(0);
  }
  100% {
    opacity: 0;
    filter: blur(18px);
  }
}

@keyframes image-breathe {
  0% {
    transform: scale(1.03);
    filter: brightness(0.82) saturate(1.05) contrast(1.1);
  }
  100% {
    transform: scale(1.12);
    filter: brightness(1.04) saturate(1.22) contrast(1.16);
  }
}

@keyframes text-reveal {
  0% {
    opacity: 0;
    transform: translateX(-50%) translateY(14px) scale(0.98);
  }
  100% {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}

@keyframes vignette-sweep {
  0% {
    opacity: 0;
    transform: translateX(-120%);
    filter: blur(10px);
  }
  30% {
    opacity: 0.5;
    filter: blur(6px);
  }
  100% {
    opacity: 0;
    transform: translateX(120%);
    filter: blur(14px);
  }
}

@keyframes loading-bar {
  0% {
    transform: scaleX(0.15);
    opacity: 0.5;
  }
  55% {
    transform: scaleX(0.72);
    opacity: 1;
  }
  100% {
    transform: scaleX(1);
    opacity: 1;
  }
}

@media (max-width: 820px) {
  .issac-page {
    padding: 26px 12px 52px;
  }

  .issac-splash-copy {
    bottom: 14vh;
    width: 82%;
  }

  .issac-splash-image {
    width: 100%;
    height: 100%;
  }

  .pillar-grid,
  .rule-grid,
  .tier-grid {
    grid-template-columns: 1fr;
  }

  .card {
    padding: 20px 18px 22px;
  }

  .issac-header {
    padding: 22px 20px 20px;
  }
}
</style>
