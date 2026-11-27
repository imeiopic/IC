<template>
  <div class="dashboard-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer
      fluid
      class="dashboard-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative"
    >
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="dashboard-shell" aria-label="IOWB dashboard overview">
        <header class="hero-panel">
          <div class="eyebrow">IOWB • GLOBAL OPERATIONS</div>
          <h1>Operational dashboard</h1>
          <p class="lead">
            A unified operations and funding view for healthcare delivery, welfare protection, and
            humanitarian logistics across the sovereign IOWB architecture.
          </p>
        </header>

        <section class="metrics-grid" aria-label="IOWB summary metrics">
          <article class="metric-card">
            <span class="metric-label">Committed capital</span>
            <strong>{{ formatCurrency(totals.totalCommitted) }}</strong>
          </article>
          <article class="metric-card">
            <span class="metric-label">Program portfolio</span>
            <strong>{{ totals.totalPrograms }} active tracks</strong>
          </article>
          <article class="metric-card">
            <span class="metric-label">Active initiatives</span>
            <strong>{{ totals.activePrograms }} in motion</strong>
          </article>
          <article class="metric-card">
            <span class="metric-label">Average progress</span>
            <strong>{{ totals.averageProgress }}%</strong>
          </article>
        </section>

        <section class="actions-row">
          <button type="button" class="primary-button" @click="goToFunding">Open funding center</button>
          <button type="button" class="secondary-button" @click="goToPrograms">View programs</button>
          <button type="button" class="secondary-button" @click="goToCharter">Read charter</button>
        </section>

        <section class="panel-block">
          <div class="section-header">
            <span class="section-kicker">Portfolio</span>
            <h2>Priority programs</h2>
          </div>

          <div v-if="loading" class="empty-state">Synchronizing the IOWB ledger…</div>
          <div v-else-if="programs.length === 0" class="empty-state">No program data available yet.</div>

          <div v-else class="program-grid">
            <article v-for="program in programs.slice(0, 6)" :key="program.id ?? program.name" class="program-card">
              <div class="program-topline">
                <span class="sector-badge">{{ program.sector }}</span>
                <span class="status-badge" :class="statusClass(program.status)">{{ program.status }}</span>
              </div>
              <h3>{{ program.name }}</h3>
              <p>{{ program.summary }}</p>
              <div class="program-meta">
                <span>{{ program.country }}</span>
                <span>{{ program.progress }}% funded</span>
              </div>
              <div class="progress-track">
                <span :style="{ width: `${program.progress}%` }"></span>
              </div>
              <div class="program-foot">
                <strong>{{ formatCurrency(program.committed) }}</strong>
                <small>Committed / {{ formatCurrency(program.fundingNeeded) }} needed</small>
              </div>
            </article>
          </div>
        </section>

        <section class="panel-block">
          <div class="section-header">
            <span class="section-kicker">Funding</span>
            <h2>Latest contributions</h2>
          </div>

          <div v-if="fundingRecords.length === 0" class="empty-state">No funding records yet.</div>

          <div v-else class="funding-list">
            <div v-for="entry in fundingRecords.slice(0, 5)" :key="entry.id ?? entry.donorName" class="funding-row">
              <div>
                <strong>{{ entry.donorName }}</strong>
                <small>{{ entry.entityType }} • {{ entry.country }}</small>
              </div>
              <div class="funding-meta">
                <span>{{ entry.sector }}</span>
                <strong>{{ formatCurrency(entry.amount) }}</strong>
              </div>
            </div>
          </div>
        </section>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import { useIOWB } from '@/composables/useIOWB';

const router = useRouter();
const { programs, fundingRecords, totals, loading, syncPrograms, syncFunding } = useIOWB();

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value || 0);

const statusClass = (status: string) => {
  switch (status) {
    case 'Active':
      return 'status-active';
    case 'Monitoring':
      return 'status-monitoring';
    case 'Completed':
      return 'status-completed';
    default:
      return 'status-planned';
  }
};

const goToFunding = () => router.push('/iowb-funding');
const goToPrograms = () => router.push('/iowb-programs');
const goToCharter = () => router.push('/iowb-charter');

onMounted(async () => {
  await syncPrograms();
  await syncFunding();
});
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: #020617;
  color: #f8fafc;
}

.dashboard-substrate {
  position: relative;
  overflow: hidden;
}

.full-page-background,
.ambient-glow {
  pointer-events: none;
}

.full-page-background {
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.14), transparent 38%),
    radial-gradient(circle at bottom right, rgba(168, 85, 247, 0.12), transparent 28%),
    rgba(2, 6, 23, 0.94);
}

.ambient-glow {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(15, 118, 110, 0.02), rgba(168, 85, 247, 0.04));
}

.dashboard-shell {
  position: relative;
  z-index: 1;
  width: min(1200px, calc(100vw - 2rem));
  padding: 2rem 0 4rem;
}

.hero-panel,
.metric-card,
.program-card,
.funding-row,
.panel-block {
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.28);
}

.hero-panel {
  position: relative;
  padding: 2.2rem 2rem;
  border-radius: 1.7rem;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.82), rgba(15, 23, 42, 0.72));
  overflow: hidden;
}

.hero-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(125, 211, 252, 0.08), transparent 38%, rgba(168, 85, 247, 0.08));
  pointer-events: none;
}

.eyebrow,
.section-kicker,
.metric-label {
  display: inline-block;
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.hero-panel h1 {
  margin: 0.7rem 0 0;
  font-size: clamp(2.5rem, 6vw, 4.25rem);
  line-height: 1.05;
  letter-spacing: -0.06em;
  font-weight: 900;
}

.lead {
  max-width: 880px;
  color: #dbeafe;
  font-size: 1.06rem;
  line-height: 1.7;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1.6rem;
}

.metric-card {
  position: relative;
  padding: 1.2rem 1rem;
  border-radius: 1rem;
  background: linear-gradient(180deg, rgba(15, 118, 110, 0.12), rgba(15, 23, 42, 0.72));
}

.metric-card::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 3px;
  border-radius: 999px;
  background: linear-gradient(180deg, #7dd3fc, #a78bfa);
}

.metric-card strong {
  display: block;
  margin-top: 0.7rem;
  font-size: 1.2rem;
}

.actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-top: 1.4rem;
}

.primary-button,
.secondary-button {
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  font: inherit;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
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
  transform: translateY(-1px);
  box-shadow: 0 16px 30px rgba(14, 165, 233, 0.18);
}

.panel-block {
  margin-top: 2rem;
  padding: 1.5rem 1.25rem;
  border-radius: 1.2rem;
}

.section-header {
  margin-bottom: 1rem;
}

.section-header h2 {
  margin: 0.55rem 0 0;
}

.program-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.program-card {
  padding: 1.1rem 1rem;
  border-radius: 1rem;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.program-card:hover,
.funding-row:hover,
.panel-block:hover,
.metric-card:hover {
  transform: translateY(-2px);
  border-color: rgba(125, 211, 252, 0.3);
  box-shadow: 0 18px 28px rgba(15, 23, 42, 0.24);
}

.program-topline,
.program-meta,
.program-foot,
.funding-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.sector-badge,
.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sector-badge {
  background: rgba(8, 145, 178, 0.08);
  color: #7dd3fc;
}

.status-badge.status-active {
  background: rgba(34, 197, 94, 0.11);
  color: #86efac;
}

.status-badge.status-monitoring {
  background: rgba(59, 130, 246, 0.12);
  color: #93c5fd;
}

.status-badge.status-completed {
  background: rgba(192, 132, 252, 0.12);
  color: #d8b4fe;
}

.status-badge.status-planned {
  background: rgba(251, 191, 36, 0.12);
  color: #fbbf24;
}

.program-card h3 {
  margin: 1rem 0 0.5rem;
  font-size: 1.1rem;
}

.program-card p,
.program-meta,
.program-foot,
.funding-row small {
  color: #dfe7f5;
}

.progress-track {
  width: 100%;
  height: 0.5rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.16);
  overflow: hidden;
  margin: 0.9rem 0;
}

.progress-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #7dd3fc, #a78bfa, #34d399);
}

.funding-list {
  display: grid;
  gap: 0.75rem;
}

.funding-row {
  padding: 0.95rem 1rem;
  border-radius: 0.9rem;
  border: 1px solid rgba(125, 211, 252, 0.15);
  background: rgba(8, 47, 73, 0.18);
}

.funding-meta {
  text-align: right;
}

.empty-state {
  color: #dbeafe;
  padding: 1rem 0.2rem;
}

@media (max-width: 820px) {
  .dashboard-shell {
    width: min(94vw, 680px);
    padding-top: 1rem;
  }

  .metrics-grid,
  .program-grid {
    grid-template-columns: 1fr;
  }
}
</style>
