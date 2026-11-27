<template>
  <section class="checklist-shell" aria-labelledby="sovereign-checklist-title">
    <header class="checklist-header">
      <p class="eyebrow">Sovereign node readiness</p>
      <h2 id="sovereign-checklist-title">10 things to do when real</h2>
      <p class="subtitle">
        Immediate operational actions a sovereign node should complete when becoming real inside the iopic.world and VRE ecosystem.
      </p>
    </header>

    <div class="overview-panel">
      <div class="overview-header">
        <div>
          <p class="panel-label">Readiness</p>
          <h3>{{ completedCount }} / {{ items.length }} complete</h3>
        </div>
        <div class="status-badges">
          <span class="status-pill" :class="nodeStatusTone">{{ nodeStatus }}</span>
          <span class="ledger-pill" :class="ledgerTone">{{ firebaseSyncStatus }}</span>
        </div>
      </div>
      <div class="progress-track" aria-hidden="true">
        <span :style="{ width: `${completionPercent}%` }"></span>
      </div>
      <div class="overview-actions">
        <button type="button" class="primary-button" @click="markAllComplete">Mark all complete</button>
        <button type="button" class="secondary-button" @click="resetChecklist">Reset</button>
      </div>
    </div>

    <div class="checklist-grid">
      <article
        v-for="item in items"
        :key="item.id"
        class="checklist-item"
        :class="{ checked: item.checked }"
      >
        <div class="item-index">{{ item.order }}</div>

        <div class="item-body">
          <div class="item-topline">
            <span class="category-pill">{{ item.category }}</span>
            <label class="toggle-wrap">
              <input
                :checked="item.checked"
                type="checkbox"
                :aria-label="`Mark ${item.title} complete`"
                @change="handleToggle(item.id)"
              />
              <span>{{ item.checked ? 'Complete' : 'Open' }}</span>
            </label>
          </div>

          <h4>{{ item.title }}</h4>
          <p>{{ item.summary }}</p>
          <small>{{ item.rationale }}</small>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useSovereignNodeProtocol } from '@/composables/useSovereignNodeProtocol';

const { actions, progress, syncStatus, executeAction, executeAll, reset } = useSovereignNodeProtocol();

const items = computed(() =>
  actions.value.map((action, index) => ({
    ...action,
    order: index + 1,
    checked: action.status === 'complete',
  })),
);

const completedCount = computed(() => progress.value.completed);
const completionPercent = computed(() => progress.value.percent);
const nodeStatus = computed(() => {
  if (progress.value.percent >= 100) return 'Node status: ready';
  if (progress.value.percent >= 70) return 'Node status: syncing';
  return 'Node status: booting';
});
const firebaseSyncStatus = computed(() => {
  if (syncStatus.value === 'stable') return 'Firebase sync stable';
  if (syncStatus.value === 'warming') return 'Firebase sync warming';
  return 'Firebase sync pending';
});
const nodeStatusTone = computed(() => ({
  ready: progress.value.percent >= 100,
  syncing: progress.value.percent >= 70 && progress.value.percent < 100,
  booting: progress.value.percent < 70,
}));
const ledgerTone = computed(() => ({
  stable: syncStatus.value === 'stable',
  warming: syncStatus.value === 'warming',
  pending: syncStatus.value === 'pending',
}));

const markAllComplete = () => {
  executeAll();
};

const resetChecklist = () => {
  reset();
};

const handleToggle = (actionId: string) => {
  executeAction(actionId);
};
</script>

<style scoped>
.checklist-shell {
  min-height: 100vh;
  padding: 3rem 1.25rem 4rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 30%),
    linear-gradient(180deg, #020817 0%, #0f172a 100%);
  color: #ebf8ff;
}

.checklist-header,
.overview-panel,
.checklist-grid {
  max-width: 1000px;
  margin-inline: auto;
}

.checklist-header {
  text-align: center;
  margin-bottom: 2rem;
}

.eyebrow {
  margin: 0 0 0.75rem;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.28rem;
  text-transform: uppercase;
  color: #67e8f9;
}

h2 {
  margin: 0;
  font-size: clamp(2.2rem, 6vw, 4.2rem);
  line-height: 1;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.subtitle {
  max-width: 760px;
  margin: 1rem auto 0;
  color: rgba(191, 219, 254, 0.8);
  line-height: 1.7;
}

.overview-panel {
  display: grid;
  gap: 1rem;
  padding: 1.1rem 1.2rem;
  border: 1px solid rgba(103, 232, 249, 0.22);
  border-radius: 1.2rem;
  background: rgba(8, 15, 25, 0.8);
  box-shadow: 0 18px 28px rgba(2, 6, 23, 0.26);
}

.panel-label {
  margin: 0;
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(191, 219, 254, 0.72);
}

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}

.status-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: flex-end;
}

.status-pill,
.ledger-pill {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 800;
  white-space: nowrap;
}

.status-pill.ready,
.ledger-pill.stable {
  background: rgba(52, 211, 153, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.4);
  color: #a7f3d0;
}

.status-pill.syncing,
.ledger-pill.warming {
  background: rgba(250, 204, 21, 0.1);
  border: 1px solid rgba(250, 204, 21, 0.28);
  color: #fef3c7;
}

.status-pill.booting,
.ledger-pill.pending {
  background: rgba(148, 163, 184, 0.12);
  border: 1px solid rgba(148, 163, 184, 0.28);
  color: #dbeafe;
}

h3 {
  margin: 0.25rem 0 0;
  font-size: clamp(1.5rem, 3vw, 2.5rem);
}

.progress-track {
  position: relative;
  overflow: hidden;
  height: 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.3);
  background: rgba(148, 163, 184, 0.12);
}

.progress-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #67e8f9, #22d3ee, #34d399);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.3);
}

.overview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.primary-button,
.secondary-button {
  border: 1px solid rgba(103, 232, 249, 0.4);
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  background: rgba(34, 211, 238, 0.08);
  color: #e0f2fe;
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.secondary-button {
  border-color: rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.72);
}

.checklist-grid {
  margin-top: 1.5rem;
  display: grid;
  gap: 1rem;
}

.checklist-item {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1.1rem;
  background: rgba(8, 15, 25, 0.8);
  border: 1px solid rgba(125, 211, 252, 0.18);
  transition: border-color 0.2s ease, transform 0.2s ease, background 0.2s ease;
}

.checklist-item.checked {
  border-color: rgba(52, 211, 153, 0.5);
  background: rgba(6, 78, 59, 0.18);
}

.item-index {
  display: grid;
  place-items: center;
  min-height: 64px;
  border-radius: 1rem;
  background: rgba(34, 211, 238, 0.11);
  border: 1px solid rgba(34, 211, 238, 0.2);
  font-size: 1.4rem;
  font-weight: 900;
  color: #7dd3fc;
}

.item-body {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.item-topline {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  align-items: center;
}

.category-pill {
  display: inline-flex;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.12);
  color: #dbeafe;
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.toggle-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #dfeefe;
}

.toggle-wrap input {
  accent-color: #34d399;
  width: 1rem;
  height: 1rem;
}

h4 {
  margin: 0;
  font-size: clamp(1.05rem, 2vw, 1.5rem);
  line-height: 1.4;
}

p,
small {
  margin: 0;
  color: rgba(191, 219, 254, 0.82);
  line-height: 1.7;
}

small {
  color: rgba(191, 219, 254, 0.68);
}

@media (max-width: 640px) {
  .checklist-item {
    grid-template-columns: 1fr;
  }

  .item-index {
    min-height: 52px;
  }
}
</style>
