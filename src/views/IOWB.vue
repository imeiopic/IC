<template>
  <div class="iowb-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer
      fluid
      class="iowb-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative"
    >
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="iowb-shell" aria-label="IOWB global health and welfare architecture overview">
        <header class="hero-panel">
          <div class="eyebrow">1 WORLD • 1 PEOPLE • 1 GOAL • 1 REALITY</div>
          <div class="hero-topline">
            <h1>IOWB</h1>
            <div class="hero-mark" aria-hidden="true">◎</div>
          </div>
          <p class="subtitle">International Organization for World Bank</p>
          <p class="lead">
            A sovereign chartered financial and operational platform for global human dignity,
            ecological restoration, and crisis resilience. Grounded in the founding equation
            <strong>I = VR²</strong> and the mission statement
            <strong>“We fund everything for the good of the Earth and humanity.”</strong>
            The framework aligns healthcare financing, social welfare, and humanitarian logistics
            under a single institutional engine designed to replace fragmented donor silos with a
            unified planetary response architecture.
          </p>

          <div class="trust-row" aria-label="IOWB trust signals">
            <span class="trust-pill">Sovereign mandate</span>
            <span class="trust-pill">Human-first allocation</span>
            <span class="trust-pill">Planetary resilience</span>
            <span class="trust-pill">Global response rails</span>
          </div>

          <div class="stat-row" aria-label="IOWB operational metrics">
            <div class="stat-card">
              <span class="stat-label">Mission</span>
              <strong>1 World • 1 People • 1 Goal</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">Operating Law</span>
              <strong>I = VR²</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">Mandate</span>
              <strong>Human security + planetary repair</strong>
            </div>
          </div>

          <div class="cta-row">
            <button type="button" class="primary-button" @click="scrollToArchitecture">View architecture</button>
            <button type="button" class="secondary-button" @click="scrollToRoadmap">Launch roadmap</button>
            <button type="button" class="secondary-button" @click="goToDashboard">Open dashboard</button>
            <button type="button" class="secondary-button" @click="goToPrograms">View programs</button>
            <button type="button" class="secondary-button" @click="goToFunding">Funding center</button>
            <button type="button" class="secondary-button" @click="goToCharter">Read charter</button>
          </div>
        </header>

        <section class="mission-rail" aria-label="IOWB operating priorities">
          <article v-for="priority in priorities" :key="priority.title" class="mission-card">
            <span class="mission-icon">{{ priority.icon }}</span>
            <div>
              <strong>{{ priority.title }}</strong>
              <p>{{ priority.detail }}</p>
            </div>
          </article>
        </section>

        <section class="content-grid">
          <article class="info-panel manifesto-panel">
            <div class="panel-kicker">Charter Declaration</div>
            <h2>“We fund everything for the good of the Earth and humanity.”</h2>
            <p>
              This motto is the institutional anchor of the IOWB. It reframes finance away from
              extractive debt cycles and toward sovereign asset grounding, ecological restoration,
              and universal human dignity. Every resource deployment must increase human capability,
              improve public health outcomes, and restore planetary equilibrium.
            </p>
            <p>
              The mandate supersedes legacy bureaucratic fragmentation and channels donor capital,
              recipient-state coordination, and humanitarian delivery through a single sovereign trust
              framework built for the common reality of all people.
            </p>
          </article>

          <article class="info-panel">
            <div class="panel-kicker">Core principles</div>
            <h2>Four non-negotiable pillars</h2>
            <ul>
              <li><strong>Absolute Resource Allocation:</strong> public funds are routed to projects that elevate capability and restore equilibrium.</li>
              <li><strong>Unmediated Peer-Vouching Trust:</strong> trust is validated through peer-to-peer execution, not exploitative intermediaries.</li>
              <li><strong>16-Thread Execution Mesh:</strong> funding, identity, geospatial anchoring, and logistics are synchronized for zero-leakage accountability.</li>
              <li><strong>Eco-Centric Sovereign Backing:</strong> finance is grounded in biosphere regeneration, clean energy, and sustainable welfare.</li>
            </ul>
          </article>
        </section>

        <section class="section-block">
          <div class="section-header">
            <span class="section-kicker">Three pillars</span>
            <h2>Core mandate architecture</h2>
          </div>

          <div class="pillar-grid">
            <article v-for="pillar in pillars" :key="pillar.title" class="pillar-card">
              <div class="pillar-header">
                <span class="pillar-thread">{{ pillar.thread }}</span>
                <h3>{{ pillar.title }}</h3>
              </div>
              <p>{{ pillar.description }}</p>
            </article>
          </div>
        </section>

        <section id="architecture" class="section-block architecture-block">
          <div class="section-header">
            <span class="section-kicker">Operational design</span>
            <h2>Integrated structure</h2>
          </div>

          <div class="architecture-diagram" aria-label="IOWB institutional architecture">
            <div class="architecture-node board-node">
              <span class="node-tag">Board</span>
              <strong>IOWB Governing Board</strong>
              <small>Donor nations • recipient states • WHO • civil society</small>
            </div>

            <div class="connector-row">
              <div class="branch-link"></div>
              <div class="branch-link"></div>
              <div class="branch-link"></div>
            </div>

            <div class="architecture-row">
              <div class="program-node health-node">
                <span class="node-tag">Pillar 1</span>
                <strong>Healthcare Funding</strong>
              </div>
              <div class="program-node welfare-node">
                <span class="node-tag">Pillar 2</span>
                <strong>Welfare & Safety Nets</strong>
              </div>
              <div class="program-node logistics-node">
                <span class="node-tag">Pillar 3</span>
                <strong>Humanitarian Logistics</strong>
              </div>
            </div>

            <div class="hub-node">
              <span class="node-tag">Execution layer</span>
              <strong>Regional Hubs & IFC</strong>
              <small>Local procurement • last-mile delivery • digital ID • warehousing</small>
            </div>
          </div>
        </section>

        <section class="section-block operations-block">
          <div class="section-header">
            <span class="section-kicker">Operations</span>
            <h2>Production-ready execution model</h2>
          </div>

          <div class="operations-grid">
            <article v-for="capacity in operatingCapabilities" :key="capacity.title" class="mini-panel">
              <div class="mini-icon">{{ capacity.icon }}</div>
              <h3>{{ capacity.title }}</h3>
              <p>{{ capacity.description }}</p>
            </article>
          </div>
        </section>

        <section class="section-block returns-block">
          <div class="section-header">
            <span class="section-kicker">Funding portals</span>
            <h2>Digital infrastructure for global mobilization</h2>
          </div>

          <div class="returns-grid">
            <div v-for="innovation in strategicInnovations" :key="innovation.title" class="mini-panel">
              <h3>{{ innovation.title }}</h3>
              <p>{{ innovation.description }}</p>
            </div>
          </div>

          <div class="portal-banner">
            <p>
              Operationalization is channeled through the IOPIC digital infrastructure at
              <a href="https://iopic.world" target="_blank" rel="noopener noreferrer">iopic.world</a>
              and
              <a href="https://iopic.world/funding" target="_blank" rel="noopener noreferrer">iopic.world/funding</a>,
              uniting sovereign nodes, contributors, and grant programs into a single funding and
              execution frontier.
            </p>
          </div>
        </section>

        <section class="section-block readiness-block">
          <div class="section-header">
            <span class="section-kicker">Readiness</span>
            <h2>Institutional operating standards</h2>
          </div>

          <div class="readiness-list">
            <div v-for="item in readinessChecks" :key="item.title" class="readiness-item">
              <span class="checkmark">✓</span>
              <div>
                <strong>{{ item.title }}</strong>
                <p>{{ item.detail }}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="roadmap" class="section-block">
          <div class="section-header">
            <span class="section-kicker">Implementation roadmap</span>
            <h2>Four-stage transition</h2>
          </div>

          <div class="timeline">
            <div v-for="phase in phases" :key="phase.title" class="timeline-item">
              <span class="phase-badge">{{ phase.phase }}</span>
              <div>
                <h3>{{ phase.title }}</h3>
                <p>{{ phase.summary }}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { CContainer } from '@coreui/vue';
import { useRouter } from 'vue-router';
import AppNavbar from '@/components/layout/AppNavbar.vue';

const router = useRouter();

const pillars = [
  {
    title: 'Universal Healthcare Financing (UHC)',
    thread: 'Pillar 1',
    description:
      'Focuses on primary healthcare infrastructure, maternal-child health, pandemic preparedness, and national health insurance subsidization through concessional grants and long-term zero-interest loans linked to domestic revenue reforms.',
  },
  {
    title: 'Social Welfare & Safety Nets',
    thread: 'Pillar 2',
    description:
      'Covers conditional and unconditional cash transfers, anti-poverty measures, pension protections, and climate-shock adaptation stipends through rapid-deployment fiscal buffers that scale during downturns and emergencies.',
  },
  {
    title: 'Global Logistics & Supply Chain Infrastructure',
    thread: 'Pillar 3',
    description:
      'Creates pre-positioned medical stockpiles, cold-chain transport, last-mile delivery systems, and transparent procurement networks that reduce lead times and stabilize emergency supply chains.',
  },
];

const priorities = [
  {
    icon: '◎',
    title: 'Funding windows',
    detail: 'Unified, traceable capital deployment across health, welfare, and logistics.',
  },
  {
    icon: '▣',
    title: 'Digital rails',
    detail: 'Direct, auditable delivery nodes using digital identity and mobile finance.',
  },
  {
    icon: '◈',
    title: 'Procurement hubs',
    detail: 'Pre-negotiated regional sourcing for vaccines, care products, and essentials.',
  },
  {
    icon: '✦',
    title: 'Shock activation',
    detail: 'Automatic response triggers across public health and welfare emergencies.',
  },
];

const operatingCapabilities = [
  {
    icon: '◎',
    title: 'Sovereign capital routing',
    description:
      'Capital is allocated via transparent, auditable funding windows tied to measurable health, welfare, and logistics impact rather than fragmented legacy channels.',
  },
  {
    icon: '▣',
    title: 'Logistics intelligence',
    description:
      'Cold-chain corridors, warehousing, and e-logistics data are integrated to reduce procurement delay and boost delivery reliability in crisis environments.',
  },
  {
    icon: '◈',
    title: 'Human-first welfare delivery',
    description:
      'Digital ID and cash-transfer rails reduce leakage while ensuring the right households receive direct support quickly and consistently.',
  },
  {
    icon: '✦',
    title: 'Operational accountability',
    description:
      'Every grant, shipment, and milestone is traceable through synchronized execution threads, creating near real-time governance visibility for funders and public stakeholders.',
  },
];

const strategicInnovations = [
  {
    title: 'Unified Funding Windows',
    description:
      'Merges fragmented trust funds into a single multi-donor revolving fund backed by IBRD leverage, enabling each $1 in donor capital to unlock up to $4 in concessional health and welfare investment.',
  },
  {
    title: 'Digital-First Welfare Rails',
    description:
      'Integrates national digital identity and mobile-money infrastructure to deliver direct, corruption-resistant transfers during welfare and humanitarian crises.',
  },
  {
    title: 'Strategic Procurement Hubs',
    description:
      'Pre-negotiates regional supply contracts for essential medicines, vaccines, and food to compress procurement timelines from months to days.',
  },
  {
    title: 'Automatic Shock Triggers',
    description:
      'Links macroeconomic or epidemiological thresholds to emergency releases of funding and logistics support without slow approval bottlenecks.',
  },
];

const readinessChecks = [
  {
    title: 'Governance integrity',
    detail: 'Peer-vouching trust models and transparent reporting structures ensure funding decisions are accountable to both sovereign stakeholders and public outcomes.',
  },
  {
    title: 'Data-backed deployment',
    detail: 'Impact, funding, and logistics records are supported by a structured operations layer designed for downstream dashboards, reporting, and live monitoring.',
  },
  {
    title: 'Emergency activation',
    detail: 'Rapid response triggers are designed to mobilize support during epidemics, market shocks, climate events, and large-scale humanitarian disruptions.',
  },
  {
    title: 'Public trust infrastructure',
    detail: 'The architecture is built around traceability, anti-leakage controls, and clear public-facing stewardship to support legitimacy and adoption.',
  },
];

const phases = [
  {
    phase: 'Phase 1',
    title: 'Feasibility & charter harmonization',
    summary: 'Draft articles of agreement, unify mandates between the World Bank, WHO, and humanitarian agencies, and establish governance rules that balance donor accountability with recipient autonomy.',
  },
  {
    phase: 'Phase 2',
    title: 'Capitalization & pilot testing',
    summary: 'Secure initial capital commitments through a dedicated replenishment round and launch pilots in fragile, low-income states focused on integrated insurance scaling and shock-responsive protection.',
  },
  {
    phase: 'Phase 3',
    title: 'Global logistics integration',
    summary: 'Deploy regional warehousing, cold-chain capacity, and digital tracking tools to ensure end-to-end visibility across medical and welfare distribution networks.',
  },
  {
    phase: 'Phase 4',
    title: 'Permanent shock facility',
    summary: 'Institutionalize automatic trigger mechanisms so epidemiological or fiscal shocks release funding and procurement support in near real time.',
  },
];

const scrollToArchitecture = () => {
  const section = document.getElementById('architecture');
  section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const scrollToRoadmap = () => {
  const section = document.getElementById('roadmap');
  section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const goToDashboard = () => {
  router.push('/iowb-dashboard');
};

const goToPrograms = () => {
  router.push('/iowb-programs');
};

const goToFunding = () => {
  router.push('/iowb-funding');
};

const goToCharter = () => {
  router.push('/iowb-charter');
};
</script>

<style scoped>
.iowb-page {
  min-height: 100vh;
  background: #020617;
  color: #f8fafc;
}

.iowb-substrate {
  position: relative;
  overflow: hidden;
}

.full-page-background,
.ambient-glow {
  pointer-events: none;
}

.full-page-background {
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.12), transparent 38%),
    radial-gradient(circle at bottom right, rgba(14, 165, 233, 0.1), transparent 28%),
    rgba(2, 6, 23, 0.94);
}

.ambient-glow {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(16, 185, 129, 0.02), rgba(168, 85, 247, 0.04));
}

.iowb-shell {
  position: relative;
  z-index: 1;
  width: min(1200px, calc(100vw - 2rem));
  padding: 2rem 0 4rem;
}

.hero-panel,
.info-panel,
.pillar-card,
.mini-panel,
.timeline-item,
.architecture-diagram,
.readiness-item {
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.28);
}

.hero-panel {
  position: relative;
  padding: 2.2rem 2rem;
  border-radius: 1.7rem;
  background:
    linear-gradient(135deg, rgba(15, 23, 42, 0.84), rgba(15, 23, 42, 0.7)),
    radial-gradient(circle at top right, rgba(34, 211, 238, 0.1), transparent 32%);
  overflow: hidden;
}

.hero-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(125, 211, 252, 0.08), transparent 38%, rgba(168, 85, 247, 0.1));
  pointer-events: none;
}

.eyebrow,
.panel-kicker,
.section-kicker,
.node-tag {
  display: inline-block;
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.hero-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 0.7rem;
}

.hero-panel h1 {
  margin: 0;
  font-size: clamp(3rem, 8vw, 6rem);
  line-height: 0.9;
  letter-spacing: -0.06em;
  font-weight: 900;
}

.hero-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 1rem;
  border: 1px solid rgba(125, 211, 252, 0.28);
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.12), rgba(168, 85, 247, 0.1));
  color: #7dd3fc;
  font-size: 1.5rem;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
}

.subtitle {
  margin: 0.5rem 0 1rem;
  font-size: 1.05rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: #cbd5e1;
}

.lead {
  max-width: 920px;
  color: #dbeafe;
  font-size: 1.08rem;
  line-height: 1.7;
}

.stat-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1.6rem;
}

.stat-card {
  position: relative;
  padding: 1rem 1.1rem;
  border-radius: 1rem;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: linear-gradient(180deg, rgba(15, 118, 110, 0.12), rgba(15, 23, 42, 0.72));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
}

.stat-card::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, #7dd3fc, #a78bfa);
}

.stat-label {
  display: block;
  margin-bottom: 0.35rem;
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #93c5fd;
}

.stat-card strong {
  font-size: 1.08rem;
  color: #f8fafc;
}

.trust-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1rem;
}

.trust-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.42rem 0.8rem;
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.22);
  background: rgba(2, 132, 199, 0.07);
  color: #d9f3ff;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  margin-top: 1.6rem;
}

.primary-button,
.secondary-button {
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 0.8rem 1.3rem;
  font: inherit;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.primary-button {
  color: #020617;
  background: linear-gradient(135deg, #7dd3fc, #a78bfa, #c4b5fd);
  box-shadow: 0 12px 24px rgba(125, 211, 252, 0.25);
}

.secondary-button {
  color: #e2e8f0;
  background: rgba(15, 23, 42, 0.8);
  border-color: rgba(125, 211, 252, 0.28);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.03);
}

.primary-button:hover,
.secondary-button:hover {
  transform: translateY(-1px) scale(1.01);
  box-shadow: 0 16px 30px rgba(14, 165, 233, 0.18);
}

.primary-button:focus-visible,
.secondary-button:focus-visible {
  outline: 2px solid rgba(125, 211, 252, 0.75);
  outline-offset: 2px;
}

.mission-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1.25rem;
}

.mission-card {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  padding: 1rem 1rem 0.9rem;
  border-radius: 1rem;
  border: 1px solid rgba(125, 211, 252, 0.18);
  background: rgba(15, 23, 42, 0.72);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.24);
}

.mission-icon {
  display: inline-flex;
  width: 2.2rem;
  height: 2.2rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.8rem;
  background: rgba(125, 211, 252, 0.1);
  color: #7dd3fc;
  font-weight: 700;
}

.mission-card strong {
  display: block;
  font-size: 0.92rem;
  margin-bottom: 0.25rem;
}

.mission-card p {
  margin: 0;
  color: #dbeafe;
  line-height: 1.5;
  font-size: 0.82rem;
}

.content-grid,
.returns-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.2rem;
  margin-top: 1.6rem;
}

.info-panel,
.mini-panel {
  padding: 1.5rem;
  border-radius: 1.2rem;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.mini-panel:hover,
.pillar-card:hover,
.timeline-item:hover,
.info-panel:hover,
.readiness-item:hover {
  transform: translateY(-2px);
  border-color: rgba(125, 211, 252, 0.3);
  box-shadow: 0 18px 28px rgba(15, 23, 42, 0.24);
}

.info-panel h2,
.section-header h2,
.mini-panel h3,
.timeline-item h3,
.pillar-card h3 {
  margin: 0.5rem 0 0.7rem;
}

.manifesto-panel h2 {
  line-height: 1.25;
}

.info-panel p,
.info-panel li,
.mini-panel p,
.pillar-card p,
.timeline-item p,
.architecture-node small,
.portal-banner p {
  color: #dfe7f5;
  line-height: 1.7;
}

.info-panel ul {
  margin: 0.9rem 0 0 1.1rem;
  padding: 0;
}

.section-block {
  margin-top: 2rem;
}

.section-header {
  margin-bottom: 1rem;
}

.pillar-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.pillar-card {
  padding: 1.25rem 1.2rem;
  border-radius: 1.1rem;
}

.pillar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 0.9rem;
}

.pillar-thread {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(8, 145, 178, 0.08);
  color: #7dd3fc;
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.architecture-block {
  margin-top: 2.5rem;
}

.architecture-diagram {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 1.4rem;
}

.architecture-node,
.program-node,
.hub-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.5rem;
  padding: 1.2rem 1rem;
  border-radius: 1rem;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(8, 47, 73, 0.35);
}

.board-node {
  margin: 0 auto;
  max-width: 560px;
}

.connector-row,
.architecture-row {
  display: grid;
  gap: 1rem;
}

.connector-row {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.branch-link {
  height: 1.5rem;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(34, 211, 238, 0.1), rgba(168, 85, 247, 0.5), rgba(34, 211, 238, 0.1));
}

.architecture-row {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.program-node {
  min-height: 120px;
}

.health-node {
  background: rgba(14, 116, 144, 0.18);
}

.welfare-node {
  background: rgba(16, 185, 129, 0.14);
}

.logistics-node {
  background: rgba(168, 85, 247, 0.15);
}

.hub-node {
  margin: 0 auto;
  max-width: 680px;
  width: 100%;
  background: rgba(59, 130, 246, 0.12);
}

.portal-banner {
  margin-top: 1.3rem;
  padding: 1.1rem 1.25rem;
  border-radius: 1rem;
  border: 1px solid rgba(125, 211, 252, 0.18);
  background: rgba(8, 145, 178, 0.08);
}

.portal-banner a {
  color: #7dd3fc;
  text-decoration: underline;
}

.timeline {
  display: grid;
  gap: 0.9rem;
}

.timeline-item {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 1rem;
  align-items: start;
  padding: 1rem 1.1rem;
  border-radius: 1rem;
}

.phase-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.5rem;
  padding: 0.5rem 0.72rem;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.18), rgba(59, 130, 246, 0.1));
  border: 1px solid rgba(192, 132, 252, 0.25);
  color: #d8b4fe;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

@media (max-width: 820px) {
  .iowb-shell {
    width: min(94vw, 680px);
    padding-top: 1rem;
  }

  .hero-panel {
    padding: 1.4rem 1rem;
  }

  .stat-row,
  .mission-rail,
  .content-grid,
  .pillar-grid,
  .returns-grid,
  .operations-grid,
  .architecture-row,
  .connector-row,
  .readiness-list {
    grid-template-columns: 1fr;
  }

  .timeline-item {
    grid-template-columns: 1fr;
  }
}

.operations-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.mini-icon {
  display: inline-flex;
  width: 2.5rem;
  height: 2.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.8rem;
  background: rgba(125, 211, 252, 0.12);
  color: #7dd3fc;
  font-size: 1.1rem;
  margin-bottom: 0.8rem;
}

.readiness-block {
  margin-top: 2rem;
}

.readiness-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.readiness-item {
  display: flex;
  gap: 0.9rem;
  align-items: flex-start;
  padding: 1rem 1rem;
  border-radius: 1rem;
}

.checkmark {
  display: inline-flex;
  width: 1.8rem;
  height: 1.8rem;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(34, 197, 94, 0.12);
  color: #86efac;
  font-weight: 900;
  flex-shrink: 0;
}

.readiness-item strong {
  display: block;
  margin-bottom: 0.35rem;
}

.readiness-item p {
  margin: 0;
  color: #dbeafe;
  line-height: 1.6;
}
</style>
