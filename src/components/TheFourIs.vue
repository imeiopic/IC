<script setup lang="ts">
interface Quadrant {
  name: string;
  code: string;
  tag: string;
  metric: string;
  description: string;
  accent: string;
}

const quadrants: Quadrant[] = [
  {
    name: 'Instance',
    code: '0000',
    tag: 'L3 / mesh',
    metric: '81.4%',
    description: 'Substrate anchor and cluster continuity.',
    accent: '#38bdf8'
  },
  {
    name: 'Identity',
    code: '0001',
    tag: 'MAN key',
    metric: 'EAL6+',
    description: 'Local sovereign trust and cryptographic proof.',
    accent: '#8b5cf6'
  },
  {
    name: 'Intent',
    code: 'V',
    tag: 'signal',
    metric: 'I = VR²',
    description: 'Human-led vision signed to the mesh.',
    accent: '#f59e0b'
  },
  {
    name: 'Information',
    code: '→',
    tag: 'audit',
    metric: '12.4M',
    description: 'Transparency, settlement, and record integrity.',
    accent: '#34d399'
  }
];
</script>

<template>
  <div class="four-is-page">
    <div class="phone-shell">
      <div class="phone-frame">
        <div class="device-name">Sovereign Smartphone</div>

        <div class="hardware-toggle" aria-label="Kernel defense toggle">
          <span class="toggle-indicator" />
        </div>

        <div class="left-spine" aria-hidden="true">
          <span class="spine-label">Thread</span>
          <div class="dial" aria-label="Thread selector dial">
            <div class="dial-inner" />
          </div>
        </div>

        <div class="right-spine" aria-hidden="true">
          <span class="spine-label">Intent</span>
          <div class="paddle">
            <span>V</span>
          </div>
        </div>

        <header class="sovereign-header">
          <div class="identity-tag">0001</div>
          <div class="status-stack">
            <span class="mode-badge">LIVE MESH</span>
            <small>Level 3 / P2P</small>
          </div>
          <div class="reality-state">1111111111111111</div>
        </header>

        <main class="command-panel">
          <div class="panel-header">
            <span class="panel-kicker">4D QUADRANT HUD</span>
            <span class="panel-mark">iiii</span>
          </div>

          <div class="quadrant-grid">
            <article v-for="quad in quadrants" :key="quad.name" class="quadrant-card" :style="{ '--accent': quad.accent }">
              <div class="quad-meta">
                <span>{{ quad.code }}</span>
                <span>{{ quad.tag }}</span>
              </div>
              <h2>{{ quad.name }}</h2>
              <div class="metric-line">{{ quad.metric }}</div>
              <p>{{ quad.description }}</p>
            </article>
          </div>
        </main>

        <section class="trade-bar" aria-label="Molecular trade bar">
          <div class="trade-copy">
            <span class="trade-kicker">Molecular Trade</span>
            <strong>16-thread settlement stream</strong>
          </div>
          <button class="sign-button">SIGN INTENT</button>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
:global(body) {
  margin: 0;
  background: #020817;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

.four-is-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2.5rem 1rem;
  background:
    radial-gradient(circle at top, rgba(56, 189, 248, 0.18), transparent 32%),
    linear-gradient(180deg, #030712 0%, #020b1a 100%);
  color: #e2e8f0;
}

.phone-shell {
  width: min(100%, 480px);
  display: flex;
  justify-content: center;
}

.phone-frame {
  position: relative;
  width: 100%;
  min-height: 860px;
  background:
    linear-gradient(180deg, rgba(5, 11, 20, 0.95) 0%, rgba(7, 13, 23, 0.98) 100%);
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 36px;
  box-shadow:
    0 40px 80px rgba(2, 6, 23, 0.8),
    inset 0 0 0 1px rgba(125, 211, 252, 0.08),
    inset 0 0 28px rgba(15, 118, 110, 0.08);
  overflow: hidden;
}

.phone-frame::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, rgba(56, 189, 248, 0.09), transparent 30%, transparent 70%, rgba(167, 139, 250, 0.06));
  pointer-events: none;
}

.device-name {
  position: absolute;
  top: 18px;
  left: 24px;
  z-index: 2;
  font-size: 0.52rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #7dd3fc;
  font-weight: 800;
}

.hardware-toggle {
  position: absolute;
  left: 50%;
  top: 14px;
  transform: translateX(-50%);
  width: 96px;
  height: 24px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.18);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 6px;
  z-index: 2;
}

.toggle-indicator {
  display: block;
  width: 34px;
  height: 12px;
  border-radius: 999px;
  background: linear-gradient(90deg, #34d399 0%, #10b981 100%);
  box-shadow: 0 0 14px rgba(52, 211, 153, 0.7);
}

.left-spine,
.right-spine {
  position: absolute;
  top: 120px;
  bottom: 110px;
  width: 54px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #7dd3fc;
  z-index: 1;
}

.left-spine {
  left: 8px;
}

.right-spine {
  right: 8px;
}

.spine-label {
  font-size: 0.52rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  opacity: 0.8;
}

.dial {
  width: 34px;
  height: 130px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.2);
  box-shadow: inset 0 0 10px rgba(56, 189, 248, 0.14);
  display: grid;
  place-items: center;
  position: relative;
}

.dial::before,
.dial::after {
  content: '';
  position: absolute;
  left: 50%;
  width: 2px;
  height: 20px;
  background: rgba(125, 211, 252, 0.9);
  transform: translateX(-50%);
}

.dial::before { top: 10px; }
.dial::after { bottom: 10px; }

.dial-inner {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid #7dd3fc;
  background: rgba(56, 189, 248, 0.18);
  box-shadow: 0 0 12px rgba(56, 189, 248, 0.45);
}

.paddle {
  width: 38px;
  height: 120px;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(15, 23, 42, 0.94);
  display: grid;
  place-items: center;
  color: #f8fafc;
  font-size: 1.5rem;
  font-weight: 800;
  box-shadow: inset 0 0 18px rgba(245, 158, 11, 0.12);
}

.sovereign-header {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.9rem;
  padding: 52px 22px 18px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.1);
}

.identity-tag,
.reality-state {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(15, 118, 110, 0.12);
  color: #e0f2fe;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  font-weight: 800;
}

.status-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  text-align: center;
}

.mode-badge {
  color: #a7f3d0;
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.2em;
}

.status-stack small {
  color: #bfdbfe;
  font-size: 0.54rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.reality-state {
  color: #fef3c7;
  border-color: rgba(250, 204, 21, 0.32);
  background: rgba(120, 119, 198, 0.08);
}

.command-panel {
  position: relative;
  z-index: 2;
  padding: 18px 20px 18px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.panel-kicker {
  font-size: 0.58rem;
  letter-spacing: 0.18em;
  color: #7dd3fc;
  font-weight: 800;
}

.panel-mark {
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #fbbf24;
}

.quadrant-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.quadrant-card {
  --accent: #38bdf8;
  position: relative;
  min-height: 190px;
  padding: 0.85rem 0.8rem 0.8rem;
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.76);
  border: 1px solid rgba(148, 163, 184, 0.14);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
}

.quadrant-card::before {
  content: '';
  position: absolute;
  inset: 0 auto auto 0;
  width: 100%;
  height: 4px;
  background: var(--accent);
  border-radius: 20px 20px 0 0;
}

.quad-meta {
  display: flex;
  justify-content: space-between;
  gap: 0.4rem;
  font-size: 0.54rem;
  color: var(--accent);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 800;
}

.quadrant-card h2 {
  margin: 0.8rem 0 0.3rem;
  font-size: 1.15rem;
  letter-spacing: -0.04em;
  color: #f8fafc;
}

.metric-line {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--accent);
  margin-bottom: 0.6rem;
}

.quadrant-card p {
  margin: 0;
  color: #dbeafe;
  line-height: 1.45;
  font-size: 0.82rem;
}

.trade-bar {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 22px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.9rem 0.9rem 0.9rem 1rem;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 18px;
  background: rgba(8, 15, 26, 0.9);
  box-shadow: 0 -15px 35px rgba(15, 23, 42, 0.5);
}

.trade-copy {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.trade-kicker {
  font-size: 0.5rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7dd3fc;
  font-weight: 800;
}

.trade-copy strong {
  font-size: 0.8rem;
  font-weight: 700;
  color: #f8fafc;
}

.sign-button {
  border: none;
  border-radius: 12px;
  padding: 0.8rem 1rem;
  background: linear-gradient(135deg, #38bdf8 0%, #7c3aed 100%);
  color: white;
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 10px 25px rgba(59, 130, 246, 0.35);
}

@media (max-width: 480px) {
  .phone-shell {
    width: min(100%, 360px);
  }

  .phone-frame {
    min-height: 760px;
  }

  .quadrant-grid {
    grid-template-columns: 1fr;
  }

  .trade-bar {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
}
</style>
