<template>
  <div class="node-activation-shell">
    <header class="page-header">
      <p class="eyebrow">Sovereign node activation</p>
      <h1>10 things to do when real</h1>
      <p class="subtitle">
        The foundational execution sequence for a node becoming operational inside the Virtual Real Earth framework and
        the iopic.world ecosystem.
      </p>
    </header>

    <section class="status-panel" aria-live="polite">
      <div class="status-header-row">
        <div>
          <p class="status-label">Operational readiness</p>
          <h2>{{ progress.completed }} / {{ progress.total }} actions complete</h2>
        </div>
        <div class="status-badges">
          <span class="status-pill" :class="nodeStatusTone">{{ nodeStatus }}</span>
          <span class="ledger-pill" :class="ledgerTone">{{ firebaseSyncStatus }}</span>
        </div>
      </div>
      <div class="progress" aria-hidden="true">
        <span :style="{ width: `${progress.percent}%` }"></span>
      </div>
      <div class="status-actions">
        <button class="primary-action" type="button" @click="executeAll">Execute all</button>
        <button class="secondary-action" type="button" @click="reset">Reset</button>
      </div>
    </section>

    <section class="runtime-summary" aria-label="Core node runtime summary">
      <div class="runtime-card">
        <span class="runtime-label">mesh</span>
        <strong>{{ nodeRuntime.threads }} threads</strong>
      </div>
      <div class="runtime-card">
        <span class="runtime-label">law</span>
        <strong>{{ nodeRuntime.relativityLaw }}</strong>
      </div>
      <div class="runtime-card">
        <span class="runtime-label">time</span>
        <strong>{{ nodeRuntime.spacetime }}</strong>
      </div>
      <div class="runtime-card">
        <span class="runtime-label">pledge</span>
        <strong>{{ sovereignPledge }}</strong>
      </div>
    </section>

    <section class="action-grid" aria-label="Foundational sovereign node actions">
      <article v-for="action in actions" :key="action.id" class="node-action-card" :class="action.status">
        <div class="action-order">{{ action.order }}</div>
        <div class="action-content">
          <div class="action-meta">
            <span class="category-tag">{{ action.category }}</span>
            <span class="state-badge" :class="action.status">
              {{ action.status === 'complete' ? 'complete' : 'ready' }}
            </span>
          </div>
          <h3>{{ action.title }}</h3>
          <p>{{ action.summary }}</p>
          <small>{{ action.rationale }}</small>
          <button class="execute-button" type="button" :disabled="action.status === 'complete'" @click="executeAction(action.id)">
            {{ action.status === 'complete' ? 'Executed' : 'Execute action' }}
          </button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useSovereignNodeProtocol } from '@/composables/useSovereignNodeProtocol';
import { SOVEREIGN_NODE_PLEDGE, SOVEREIGN_NODE_RUNTIME } from '@/utils/sovereignNodeActions';

const { actions, progress, executeAction, executeAll, reset } = useSovereignNodeProtocol();

const nodeRuntime = computed(() => SOVEREIGN_NODE_RUNTIME);
const sovereignPledge = computed(() => SOVEREIGN_NODE_PLEDGE);
const nodeStatus = computed(() => {
  if (progress.value.percent >= 100) return 'Node status: ready';
  if (progress.value.percent >= 70) return 'Node status: syncing';
  return 'Node status: booting';
});
const firebaseSyncStatus = computed(() => {
  if (progress.value.completed >= 7) return 'Firebase sync stable';
  if (progress.value.completed >= 3) return 'Firebase sync warming';
  return 'Firebase sync pending';
});
const nodeStatusTone = computed(() => ({
  ready: progress.value.percent >= 100,
  syncing: progress.value.percent >= 70 && progress.value.percent < 100,
  booting: progress.value.percent < 70,
}));
const ledgerTone = computed(() => ({
  stable: progress.value.completed >= 7,
  warming: progress.value.completed >= 3 && progress.value.completed < 7,
  pending: progress.value.completed < 3,
}));
</script>

<style scoped>
.node-activation-shell {
  min-height: 100vh;
  padding: 3rem 1.25rem 4rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.16), transparent 28%),
    linear-gradient(180deg, #020817 0%, #0b1120 100%);
  color: #e2f7ff;
}

.page-header {
  max-width: 900px;
  margin: 0 auto 2rem;
  text-align: center;
}

.eyebrow {
  margin: 0 0 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.28rem;
  font-size: 0.72rem;
  font-weight: 800;
  color: #67e8f9;
}

h1 {
  margin: 0;
  font-size: clamp(2.3rem, 6vw, 5rem);
  line-height: 1;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 900;
}

.subtitle {
  max-width: 720px;
  margin: 1rem auto 0;
  color: rgba(191, 219, 254, 0.85);
  line-height: 1.7;
  font-size: 1rem;
}

.status-panel,
.runtime-summary,
.node-action-card {
  max-width: 980px;
  margin-inline: auto;
}

.status-panel {
  display: grid;
  gap: 1rem;
  padding: 1.1rem 1.2rem;
  border: 1px solid rgba(103, 232, 249, 0.22);
  border-radius: 1.25rem;
  background: rgba(8, 15, 25, 0.8);
  box-shadow: 0 18px 30px rgba(2, 6, 23, 0.28);
}

.status-label {
  margin: 0 0 0.25rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  color: rgba(191, 219, 254, 0.72);
}

.status-header-row {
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

h2 {
  margin: 0;
  font-size: clamp(1.4rem, 3vw, 2.2rem);
  font-weight: 900;
}

.progress {
  width: 100%;
  height: 0.7rem;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(148, 163, 184, 0.18);
  border: 1px solid rgba(103, 232, 249, 0.2);
}

.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #7dd3fc, #22d3ee, #34d399);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.35);
}

.status-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.primary-action,
.secondary-action,
.execute-button {
  border: 1px solid rgba(103, 232, 249, 0.4);
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  background: rgba(34, 211, 238, 0.08);
  color: #e0f2fe;
  cursor: pointer;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.secondary-action {
  border-color: rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.72);
}

.primary-action:hover,
.secondary-action:hover,
.execute-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px rgba(34, 211, 238, 0.12);
}

.runtime-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}

.runtime-card {
  padding: 1rem;
  border-radius: 1rem;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(125, 211, 252, 0.18);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.runtime-label {
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: rgba(191, 219, 254, 0.72);
}

.runtime-card strong {
  font-size: 0.96rem;
  line-height: 1.5;
  word-break: break-word;
}

.action-grid {
  max-width: 980px;
  margin: 1.75rem auto 0;
  display: grid;
  gap: 1rem;
}

.node-action-card {
  display: grid;
  grid-template-columns: 76px 1fr;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1.1rem;
  background: rgba(8, 15, 25, 0.8);
  border: 1px solid rgba(125, 211, 252, 0.18);
}

.node-action-card.complete {
  border-color: rgba(52, 211, 153, 0.5);
  background: rgba(6, 78, 59, 0.18);
}

.action-order {
  display: grid;
  place-items: center;
  font-size: 1.6rem;
  font-weight: 900;
  border-radius: 1rem;
  color: #7dd3fc;
  background: rgba(34, 211, 238, 0.1);
  border: 1px solid rgba(34, 211, 238, 0.2);
}

.action-content {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.action-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.category-tag {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.12);
  padding: 0.35rem 0.7rem;
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #dbeafe;
}

.state-badge {
  display: inline-flex;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 800;
}

.state-badge.ready {
  background: rgba(59, 130, 246, 0.12);
  color: #bfdbfe;
}

.state-badge.complete {
  background: rgba(16, 185, 129, 0.12);
  color: #a7f3d0;
}

h3 {
  margin: 0;
  font-size: clamp(1.08rem, 2vw, 1.5rem);
  line-height: 1.4;
}

p,
small {
  margin: 0;
  color: rgba(191, 219, 254, 0.82);
  line-height: 1.7;
}

small {
  display: block;
  color: rgba(191, 219, 254, 0.7);
}

.execute-button {
  width: fit-content;
  margin-top: 0.2rem;
}

.execute-button:disabled {
  opacity: 0.6;
  cursor: default;
  box-shadow: none;
}

@media (max-width: 640px) {
  .node-action-card {
    grid-template-columns: 1fr;
  }

  .action-order {
    min-height: 56px;
  }
}
</style>
