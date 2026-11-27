<template>
  <section class="entity-menu-view">
    <header class="header-row">
      <div>
        <p class="eyebrow">ENTITY / MENU</p>
        <h2>INTERACTION LAYER</h2>
      </div>
      <button type="button" class="primary-button" @click="$emit('open-node-scan')">OPEN NODE SCAN</button>
    </header>

    <div class="menu-grid">
      <article v-for="option in options" :key="option.id" class="menu-card">
        <div class="card-kicker">{{ option.kicker }}</div>
        <h3>{{ option.title }}</h3>
        <p>{{ option.description }}</p>
        <button type="button" class="ghost-button" @click="$emit(option.action)">{{ option.actionLabel }}</button>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
const options = [
  {
    id: 'link',
    kicker: 'MESH',
    title: 'Node Linking',
    description: 'Offer peer channels, validate identity threads, and prepare handshake packets.',
    action: 'link-node',
    actionLabel: 'Link node',
  },
  {
    id: 'scan',
    kicker: 'PULSE',
    title: 'Peer Scan',
    description: 'Scan a live QR handshake from another sovereign node on the same network.',
    action: 'scan-peer',
    actionLabel: 'Scan peer',
  },
  {
    id: 'verify',
    kicker: 'TRUST',
    title: 'Trust Verification',
    description: 'Review recent confirmations, latency checks, and direct node reputation signals.',
    action: 'verify-peer',
    actionLabel: 'Verify',
  },
];
</script>

<style scoped>
.entity-menu-view {
  display: grid;
  gap: 1.25rem;
  padding: 1.25rem;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  background: rgba(10, 15, 20, 0.9);
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.eyebrow {
  margin: 0;
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #7dd3fc;
}

h2 {
  margin: 0.3rem 0 0;
  color: #ecfeff;
  font-size: clamp(1.4rem, 2vw, 2rem);
}

.primary-button,
.ghost-button {
  border-radius: 999px;
  cursor: pointer;
  transition: 0.2s ease;
}

.primary-button {
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #02202c;
  padding: 0.7rem 1rem;
  border: none;
  font-weight: 800;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.9rem;
}

.menu-card {
  display: grid;
  gap: 0.5rem;
  padding: 1rem;
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(125, 211, 252, 0.2);
}

.card-kicker {
  color: #7dd3fc;
  font-size: 0.64rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.menu-card h3 {
  margin: 0;
  color: #f0f9ff;
}

.menu-card p {
  margin: 0;
  color: rgba(224, 242, 254, 0.72);
  line-height: 1.5;
}

.ghost-button {
  margin-top: auto;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: transparent;
  color: #dbeafe;
  padding: 0.6rem 0.8rem;
}
</style>
