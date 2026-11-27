++<template>
  <div class="interface-page">
    <div class="noise-layer" aria-hidden="true" />
    <div class="particle-field" aria-hidden="true">
      <span v-for="particle in particles" :key="particle.id" class="particle" :style="particle.style" />
    </div>

    <div class="interface-shell">
      <header class="topbar">
        <div class="brand-group">
          <span class="brand-mark">IO</span>
          <div>
            <p class="eyebrow">mesh / interface</p>
            <h1>iopic.world</h1>
          </div>
        </div>

        <div class="signal-meta">
          <span class="signal-dot" :class="{ active: isOnline }" />
          <span>{{ isOnline ? 'network live' : 'standby' }}</span>
        </div>
      </header>

      <main class="interface-grid">
        <section class="hero-panel panel">
          <div class="badge-row">
            <span class="mini-badge">sovereign mode</span>
            <span class="mini-badge subtle">v2.8</span>
          </div>

          <div class="hero-copy">
            <p class="kicker">interface layer</p>
            <h2>Conscious infrastructure for the next human mesh.</h2>
            <p class="lede">
              Coordinate identity, grounding, and sovereign motion across the network with a calmer,
              faster interface designed for real-world human trust.
            </p>
          </div>

          <div class="signal-rail">
            <div v-for="card in insightCards" :key="card.label" class="signal-card">
              <span>{{ card.label }}</span>
              <strong>{{ card.value }}</strong>
            </div>
          </div>

          <div class="telemetry-strip">
            <div class="signal-meter">
              <span class="meter-label">signal strength</span>
              <div class="bar-cluster">
                <i v-for="n in 8" :key="n" :class="['bar', { active: n <= 6 }]" />
              </div>
            </div>
            <div class="phase-readout">
              <span>phase lock</span>
              <strong>stable</strong>
            </div>
          </div>

          <div class="mission-panel">
            <div class="mission-header">
              <span>mission queue</span>
              <span class="mission-status">clear</span>
            </div>
            <ul>
              <li v-for="item in missionQueue" :key="item.label">
                <span>{{ item.label }}</span>
                <strong>{{ item.value }}</strong>
              </li>
            </ul>
          </div>

          <div class="cta-row">
            <button class="primary" @click="enterMesh">
              {{ isOnline ? 'enter mesh' : 'initialize mesh' }}
            </button>
            <button class="secondary" @click="syncNodes">
              sync nodes
            </button>
          </div>

          <div class="stats-grid">
            <article>
              <span>throughput</span>
              <strong>{{ throughput }} Gbps</strong>
            </article>
            <article>
              <span>anchors</span>
              <strong>{{ metrics.anchors }}</strong>
            </article>
            <article>
              <span>reliability</span>
              <strong>{{ metrics.reliability }}%</strong>
            </article>
          </div>
        </section>

        <aside class="visual-panel panel">
          <div class="orb-wrap">
            <div class="orb-core" :class="{ online: isOnline }">
              <span class="orb-ring ring-a" />
              <span class="orb-ring ring-b" />
              <span class="orb-center">
                <small>{{ isOnline ? 'online' : 'syncing' }}</small>
                <strong>{{ syncProgress }}%</strong>
              </span>
            </div>
          </div>

          <div class="status-row">
            <div>
              <span class="label">kernel</span>
              <strong>{{ statusText }}</strong>
            </div>
            <div>
              <span class="label">mesh</span>
              <strong>{{ metrics.mesh }}</strong>
            </div>
          </div>
        </aside>

        <section class="system-panel panel">
          <div class="panel-header">
            <p>system matrix</p>
            <span>{{ currentTime }}</span>
          </div>

          <ul class="system-list">
            <li v-for="system in systems" :key="system.label">
              <span class="label">{{ system.label }}</span>
              <span class="value" :class="{ healthy: system.healthy }">{{ system.value }}</span>
            </li>
          </ul>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const syncProgress = ref(82);
const isOnline = ref(true);
const metrics = ref({
  anchors: '128',
  reliability: 99.92,
  mesh: 'equilibrium',
});

const particles = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  style: {
    left: `${(index * 17) % 100}%`,
    top: `${(index * 23) % 100}%`,
    animationDelay: `${(index % 6) * 0.7}s`,
    animationDuration: `${4 + (index % 5)}s`,
  },
}));

const insightCards = [
  { label: 'trust index', value: '97.1%' },
  { label: 'anchor drift', value: '0.03°' },
  { label: 'mesh depth', value: '12 layers' },
];

const missionQueue = [
  { label: 'identity sync', value: 'complete' },
  { label: 'grounding prep', value: 'ready' },
  { label: 'bank anchor', value: 'stable' },
];

const systems = [
  { label: 'identity', value: 'verified', healthy: true },
  { label: 'grounding', value: 'ready', healthy: true },
  { label: 'banking', value: 'linked', healthy: true },
  { label: 'mesh routing', value: 'optimized', healthy: true },
];

const throughput = computed(() => (syncProgress.value * 1.6).toFixed(1));
const statusText = computed(() => (isOnline.value ? 'secure / stable' : 'warming / awaiting sync'));
const currentTime = computed(() =>
  new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()),
);

let timer: number | undefined;

const syncNodes = () => {
  isOnline.value = false;
  const step = () => {
    syncProgress.value = (syncProgress.value + 7) % 100;
    if (syncProgress.value >= 98) {
      isOnline.value = true;
      clearInterval(timer);
      timer = undefined;
      return;
    }
  };

  if (timer) clearInterval(timer);
  timer = window.setInterval(step, 180);
};

const enterMesh = () => {
  router.push({ name: 'Connecting' });
};

onMounted(() => {
  timer = window.setInterval(() => {
    syncProgress.value = (syncProgress.value + 1) % 100;
  }, 2200);
});

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer);
});
</script>

<style scoped>
:global(body) {
  margin: 0;
  background:
    radial-gradient(circle at 15% 10%, rgba(201, 176, 130, 0.12), transparent 20%),
    radial-gradient(circle at 82% 18%, rgba(255, 255, 255, 0.04), transparent 26%),
    linear-gradient(180deg, #0c0d0f 0%, #111217 52%, #0b0d10 100%);
  color: #f5efe8;
  font-family: Inter, 'Segoe UI', sans-serif;
}

* {
  box-sizing: border-box;
}

button {
  font: inherit;
}

.interface-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
  overflow: hidden;
}

.noise-layer {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.018) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.018) 1px, transparent 1px);
  background-size: 24px 24px;
  mask-image: radial-gradient(circle at center, black 35%, transparent 100%);
  pointer-events: none;
}

.particle-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  opacity: 0.9;
}

.particle {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(227, 208, 170, 0.95), rgba(255, 255, 255, 0.16));
  box-shadow: 0 0 18px rgba(227, 208, 170, 0.38);
  animation-name: drift;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.interface-shell {
  position: relative;
  z-index: 1;
  width: min(1200px, 100%);
  border: 1px solid rgba(220, 203, 171, 0.18);
  background: rgba(18, 18, 20, 0.88);
  border-radius: 28px;
  box-shadow: 0 0 0 1px rgba(214, 193, 156, 0.05), 0 25px 80px rgba(0, 0, 0, 0.24);
  backdrop-filter: blur(18px);
  overflow: hidden;
}

.interface-shell::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(rgba(255, 255, 255, 0.02), transparent 26%),
    repeating-linear-gradient(
      0deg,
      rgba(255, 255, 255, 0.015),
      rgba(255, 255, 255, 0.015) 1px,
      transparent 1px,
      transparent 18px
    );
  pointer-events: none;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 30px 18px;
  border-bottom: 1px solid rgba(212, 196, 167, 0.12);
}

.brand-group {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-mark {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(212, 196, 167, 0.12), rgba(255, 255, 255, 0.04));
  border: 1px solid rgba(212, 196, 167, 0.22);
  color: #f7efe4;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.eyebrow,
.kicker,
.label,
.panel-header p {
  margin: 0;
  color: #d8c8a7;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.68rem;
}

.topbar h1 {
  margin: 0;
  font-size: clamp(1.5rem, 2vw, 2.2rem);
  letter-spacing: 0.08em;
  color: #f7f1e7;
}

.signal-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(212, 196, 167, 0.14);
  color: #e8dfd2;
  text-transform: lowercase;
  font-size: 0.76rem;
}

.signal-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(212, 196, 167, 0.72);
  box-shadow: 0 0 0 3px rgba(212, 196, 167, 0.1);
}

.signal-dot.active {
  background: #89d7b5;
  box-shadow: 0 0 0 3px rgba(137, 215, 181, 0.12);
}

.interface-grid {
  display: grid;
  grid-template-columns: 1.4fr 0.9fr;
  gap: 24px;
  padding: 28px 30px 30px;
}

.panel {
  border-radius: 24px;
  border: 1px solid rgba(212, 196, 167, 0.12);
  background: rgba(18, 18, 21, 0.72);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.02);
}

.hero-panel {
  padding: 28px;
}

.badge-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.mini-badge {
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  background: rgba(212, 196, 167, 0.06);
  border: 1px solid rgba(212, 196, 167, 0.18);
  color: #d8c9ab;
}

.mini-badge.subtle {
  background: rgba(255, 255, 255, 0.02);
  border-color: rgba(212, 196, 167, 0.16);
  color: #f0e6d6;
}

.hero-copy {
  margin-top: 26px;
}

.hero-copy h2 {
  margin: 10px 0 12px;
  font-size: clamp(2.2rem, 3vw, 4rem);
  line-height: 1.02;
  letter-spacing: -0.06em;
  max-width: 620px;
}

.lede {
  max-width: 620px;
  margin: 0;
  color: #b7d7ea;
  line-height: 1.7;
  font-size: 1.04rem;
}

.signal-rail {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 22px;
}

.signal-card {
  padding: 14px 12px;
  border-radius: 14px;
  border: 1px solid rgba(212, 196, 167, 0.12);
  background: rgba(255, 255, 255, 0.02);
}

.signal-card span {
  display: block;
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #c8b89b;
}

.signal-card strong {
  display: block;
  margin-top: 8px;
  color: #f2eadc;
  font-size: 1.05rem;
}

.telemetry-strip {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(120px, 0.8fr);
  gap: 12px;
  margin-top: 18px;
}

.signal-meter,
.phase-readout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(212, 196, 167, 0.12);
}

.meter-label,
.phase-readout span {
  color: #c4b28c;
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.bar-cluster {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 26px;
}

.bar {
  display: block;
  width: 6px;
  border-radius: 999px 999px 0 0;
  background: rgba(148, 163, 184, 0.18);
  height: 8px;
  transition: all 180ms ease;
}

.bar.active {
  background: linear-gradient(180deg, #f0d9a4, #d9b77a);
  box-shadow: 0 0 14px rgba(240, 217, 164, 0.5);
}

.bar:nth-child(1), .bar:nth-child(2) { height: 10px; }
.bar:nth-child(3), .bar:nth-child(4) { height: 13px; }
.bar:nth-child(5), .bar:nth-child(6) { height: 18px; }
.bar:nth-child(7), .bar:nth-child(8) { height: 24px; }

.phase-readout strong {
  color: #6ee7b7;
  font-size: 0.96rem;
  letter-spacing: 0.05em;
  text-transform: lowercase;
}

.mission-panel {
  margin-top: 22px;
  padding: 16px 18px;
  border-radius: 16px;
  border: 1px solid rgba(212, 196, 167, 0.12);
  background: rgba(255, 255, 255, 0.02);
}

.mission-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  color: #d8c8a7;
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.mission-status {
  color: #91d3b3;
}

.mission-panel ul {
  list-style: none;
  margin: 14px 0 0;
  padding: 0;
  display: grid;
  gap: 10px;
}

.mission-panel li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  color: #dfeaf6;
  font-size: 0.84rem;
}

.mission-panel strong {
  color: #f0ddba;
  text-transform: capitalize;
}

.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 26px;
}

.primary,
.secondary {
  border: 1px solid transparent;
  border-radius: 14px;
  padding: 0.9rem 1.3rem;
  min-width: 170px;
  text-transform: lowercase;
  cursor: pointer;
  transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
}

.primary {
  background: linear-gradient(135deg, #efe2c8, #d9b77a 52%, #c69b58);
  box-shadow: 0 18px 40px rgba(214, 180, 120, 0.18);
  color: #1f1b16;
  font-weight: 800;
}

.secondary {
  background: rgba(255, 255, 255, 0.02);
  border-color: rgba(214, 193, 156, 0.2);
  color: #f4e8d5;
}

.primary:hover,
.secondary:hover {
  transform: translateY(-1px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 28px;
}

.stats-grid article {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(212, 196, 167, 0.1);
  border-radius: 16px;
  padding: 16px 14px;
}

.stats-grid span {
  display: block;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #cab793;
}

.stats-grid strong {
  display: block;
  margin-top: 8px;
  font-size: 1.1rem;
  color: #f3ebdc;
}

.visual-panel {
  padding: 24px 20px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.orb-wrap {
  display: grid;
  place-items: center;
  min-height: 260px;
}

.orb-core {
  position: relative;
  width: min(260px, 60vw);
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at center, rgba(238, 216, 170, 0.18), rgba(17, 17, 20, 1) 52%),
    rgba(17, 17, 20, 0.9);
  border: 1px solid rgba(216, 195, 149, 0.28);
  box-shadow:
    0 0 0 1px rgba(214, 193, 156, 0.12),
    inset 0 0 30px rgba(240, 217, 164, 0.08),
    0 0 44px rgba(214, 193, 156, 0.12);
}

.orb-core.online {
  box-shadow:
    0 0 0 1px rgba(144, 214, 178, 0.22),
    inset 0 0 30px rgba(144, 214, 178, 0.08),
    0 0 44px rgba(144, 214, 178, 0.12);
}

.orb-ring {
  position: absolute;
  inset: 12%;
  border-radius: 50%;
  border: 1px solid rgba(214, 193, 156, 0.2);
}

.ring-a {
  transform: scale(1.2);
}

.ring-b {
  inset: 22%;
  border-color: rgba(232, 212, 176, 0.3);
}

.orb-center {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  z-index: 1;
}

.orb-center small {
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-size: 0.62rem;
  color: #d8c8a7;
}

.orb-center strong {
  font-size: clamp(1.7rem, 2vw, 2.7rem);
  letter-spacing: -0.06em;
  color: #f5efe7;
}

.status-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid rgba(212, 196, 167, 0.12);
}

.status-row > div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.status-row .label {
  font-size: 0.62rem;
}

.status-row strong {
  color: #f3ecdf;
  font-size: 0.92rem;
}

.system-panel {
  grid-column: 1 / -1;
  padding: 18px 20px 8px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
}

.panel-header span {
  color: #cbd5e1;
  font-size: 0.8rem;
}

.system-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.system-list li {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 12px;
  border-radius: 14px;
  border: 1px solid rgba(212, 196, 167, 0.12);
  background: rgba(255, 255, 255, 0.02);
}

.system-list .value {
  color: #e4d7b3;
  font-weight: 700;
  text-transform: capitalize;
}

.system-list .value.healthy {
  color: #8edbb9;
}

@keyframes drift {
  0% {
    transform: translate3d(0, 0, 0) scale(0.8);
    opacity: 0.2;
  }
  30% {
    opacity: 0.9;
  }
  50% {
    transform: translate3d(18px, -20px, 0) scale(1.15);
    opacity: 1;
  }
  100% {
    transform: translate3d(-10px, -48px, 0) scale(0.85);
    opacity: 0.2;
  }
}

@media (max-width: 860px) {
  .interface-grid {
    grid-template-columns: 1fr;
  }

  .topbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .signal-rail,
  .system-list,
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 560px) {
  .interface-page {
    padding: 20px 14px;
  }

  .topbar,
  .interface-grid {
    padding-left: 18px;
    padding-right: 18px;
  }

  .hero-panel,
  .visual-panel,
  .system-panel {
    padding-left: 16px;
    padding-right: 16px;
  }

  .signal-rail,
  .system-list,
  .stats-grid,
  .telemetry-strip {
    grid-template-columns: 1fr;
  }

  .cta-row {
    flex-direction: column;
  }

  .primary,
  .secondary {
    width: 100%;
  }
}

@media (max-width: 860px) {
  .interface-grid {
    grid-template-columns: 1fr;
  }

  .signal-rail,
  .telemetry-strip,
  .system-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .mission-panel li {
    font-size: 0.76rem;
  }
}

@media (max-width: 680px) {
  .telemetry-strip {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .topbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .stats-grid,
  .signal-rail,
  .system-list {
    grid-template-columns: 1fr;
  }

  .hero-panel,
  .visual-panel {
    padding: 20px 16px;
  }
}
</style>
