<template>
  <div class="programs-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer
      fluid
      class="programs-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative"
    >
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="programs-shell" aria-label="IOWB programs registry">
        <section class="panel-header">
          <div>
            <p class="eyebrow">IOWB registry</p>
            <h1>Program portfolio</h1>
          </div>
          <button type="button" class="primary-button" @click="openProgramForm">New program</button>
        </section>

        <div v-if="showForm" class="panel-form">
          <form class="program-form" @submit.prevent="submitProgram">
            <div class="field-grid">
              <label class="field-block">
                <span>Program name</span>
                <input v-model="form.name" type="text" required />
              </label>

              <label class="field-block">
                <span>Country</span>
                <input v-model="form.country" type="text" required />
              </label>
            </div>

            <div class="field-grid">
              <label class="field-block">
                <span>Sector</span>
                <select v-model="form.sector">
                  <option>Healthcare</option>
                  <option>Welfare</option>
                  <option>Logistics</option>
                  <option>Climate Response</option>
                </select>
              </label>

              <label class="field-block">
                <span>Status</span>
                <select v-model="form.status">
                  <option>Planned</option>
                  <option>Active</option>
                  <option>Monitoring</option>
                  <option>Completed</option>
                </select>
              </label>
            </div>

            <div class="field-grid">
              <label class="field-block">
                <span>Committed amount</span>
                <input v-model.number="form.committed" type="number" min="0" step="1000" required />
              </label>

              <label class="field-block">
                <span>Funding needed</span>
                <input v-model.number="form.fundingNeeded" type="number" min="0" step="1000" required />
              </label>
            </div>

            <label class="field-block">
              <span>Summary</span>
              <textarea v-model="form.summary" rows="4" required />
            </label>

            <div class="actions-row">
              <button type="button" class="secondary-button" @click="closeProgramForm">Cancel</button>
              <button type="submit" class="primary-button">Save program</button>
            </div>
          </form>
        </div>

        <div v-if="loading" class="empty-state">Loading the program registry…</div>
        <div v-else class="program-list">
          <article v-for="program in programs" :key="program.id ?? program.name" class="program-card">
            <div class="program-head">
              <span class="sector-badge">{{ program.sector }}</span>
              <span class="status-badge" :class="statusClass(program.status)">{{ program.status }}</span>
            </div>
            <h2>{{ program.name }}</h2>
            <p>{{ program.summary }}</p>
            <div class="meta-row">
              <span>{{ program.country }}</span>
              <span>{{ program.progress }}% progress</span>
            </div>
            <div class="progress-track">
              <span :style="{ width: `${program.progress}%` }"></span>
            </div>
            <div class="amount-row">
              <strong>{{ formatCurrency(program.committed) }}</strong>
              <small>{{ formatCurrency(program.fundingNeeded) }} needed</small>
            </div>
          </article>
        </div>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import { useIOWB } from '@/composables/useIOWB';

const { programs, loading, createProgram, syncPrograms } = useIOWB();

const showForm = ref(false);
const form = ref({
  name: '',
  country: '',
  sector: 'Healthcare',
  status: 'Active',
  committed: 0,
  fundingNeeded: 0,
  summary: '',
});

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

const openProgramForm = () => {
  showForm.value = true;
};

const closeProgramForm = () => {
  showForm.value = false;
  form.value = {
    name: '',
    country: '',
    sector: 'Healthcare',
    status: 'Active',
    committed: 0,
    fundingNeeded: 0,
    summary: '',
  };
};

const submitProgram = async () => {
  await createProgram({
    name: form.value.name,
    country: form.value.country,
    sector: form.value.sector,
    status: form.value.status,
    committed: Number(form.value.committed),
    fundingNeeded: Number(form.value.fundingNeeded),
    summary: form.value.summary,
    progress: Math.min(
      100,
      Math.max(0, Math.round((Number(form.value.committed) / Math.max(1, Number(form.value.fundingNeeded))) * 100))
    ),
  });

  await syncPrograms();
  closeProgramForm();
};
</script>

<style scoped>
.programs-page {
  min-height: 100vh;
  background: #020617;
  color: #f8fafc;
}

.programs-substrate {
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
    radial-gradient(circle at bottom right, rgba(168, 85, 247, 0.12), transparent 28%),
    rgba(2, 6, 23, 0.94);
}

.ambient-glow {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(15, 118, 110, 0.02), rgba(168, 85, 247, 0.04));
}

.programs-shell {
  position: relative;
  z-index: 1;
  width: min(1180px, calc(100vw - 2rem));
  padding: 2rem 0 4rem;
}

.panel-header,
.panel-form,
.program-card {
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.28);
}

.panel-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.35rem 1.2rem;
  border-radius: 1.5rem;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.82), rgba(15, 23, 42, 0.72));
  overflow: hidden;
}

.panel-header::before,
.panel-form::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(125, 211, 252, 0.08), transparent 38%, rgba(168, 85, 247, 0.08));
  pointer-events: none;
}

.eyebrow {
  display: inline-block;
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.panel-header h1 {
  margin: 0.5rem 0 0;
  font-size: clamp(2.2rem, 4vw, 3rem);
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

.panel-form {
  position: relative;
  margin-top: 1.4rem;
  padding: 1.25rem;
  border-radius: 1.4rem;
  overflow: hidden;
}

.program-form {
  display: grid;
  gap: 1rem;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field-block {
  display: grid;
  gap: 0.45rem;
  color: #dfe7f5;
}

.field-block span {
  font-size: 0.74rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #93c5fd;
}

.field-block input,
.field-block select,
.field-block textarea {
  width: 100%;
  border-radius: 0.85rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.7);
  color: #f8fafc;
  padding: 0.8rem 0.9rem;
  font: inherit;
}

.field-block textarea {
  resize: vertical;
  min-height: 100px;
}

.actions-row {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.program-list {
  margin-top: 1.5rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.program-card {
  border-radius: 1rem;
  padding: 1.2rem 1rem;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.program-card:hover,
.panel-form:hover,
.panel-header:hover {
  transform: translateY(-2px);
  border-color: rgba(125, 211, 252, 0.3);
  box-shadow: 0 18px 28px rgba(15, 23, 42, 0.24);
}

.program-head,
.meta-row,
.amount-row {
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

.program-card h2 {
  margin: 1rem 0 0.6rem;
  font-size: 1.2rem;
}

.program-card p,
.meta-row,
.amount-row small {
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

.empty-state {
  padding: 1.5rem 0;
  color: #dbeafe;
}

@media (max-width: 820px) {
  .programs-shell {
    width: min(94vw, 680px);
    padding-top: 1rem;
  }

  .panel-header,
  .field-grid,
  .program-list {
    grid-template-columns: 1fr;
  }

  .panel-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .program-list {
    display: grid;
  }
}
</style>
