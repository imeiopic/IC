<template>
  <main class="vistor-log-page">
    <section class="panel">
      <p class="eyebrow">VISITOR LOG</p>
      <h1>Vistor Log</h1>
      <p class="subtitle">Sovereign access registry for verified visits.</p>

      <div class="summary">
        <div class="stat">
          <span class="label">Total visits</span>
          <strong>—</strong>
        </div>
        <div class="stat">
          <span class="label">Last synced</span>
          <strong>Awaiting mesh sync</strong>
        </div>
      </div>

      <div class="empty-state">
        <p>No entries have been recorded yet.</p>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped>
.vistor-log-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem 1rem;
  background: radial-gradient(circle at top, rgba(34, 211, 238, 0.12), transparent 28%),
    linear-gradient(180deg, #020617, #0f172a);
  color: #e2f7ff;
}

.panel {
  width: min(820px, 100%);
  background: rgba(8, 15, 25, 0.86);
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 24px;
  padding: clamp(1.5rem, 3vw, 2.5rem);
  box-shadow: 0 20px 40px rgba(2, 6, 23, 0.4);
}

.eyebrow {
  margin: 0 0 0.75rem;
  color: #67e8f9;
  letter-spacing: 0.3rem;
  text-transform: uppercase;
  font-size: 0.7rem;
  font-weight: 800;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3rem);
}

.subtitle {
  margin: 0.75rem 0 1.5rem;
  color: rgba(226, 247, 255, 0.8);
}

.summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat {
  padding: 1rem;
  border-radius: 16px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(15, 23, 42, 0.7);
}

.label {
  display: block;
  color: rgba(186, 230, 253, 0.76);
  font-size: 0.72rem;
  letter-spacing: 0.12rem;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.empty-state {
  padding: 1.25rem;
  border-radius: 16px;
  border: 1px dashed rgba(103, 232, 249, 0.3);
  color: rgba(226, 247, 255, 0.75);
  background: rgba(8, 15, 25, 0.4);
}
</style>
