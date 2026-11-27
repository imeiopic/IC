<template>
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
          <span>{{ isOnline ? 'network live' : 'connecting' }}</span>
        </div>
      </header>

      <main class="interface-grid">
        <section class="hero-panel panel">
          <div class="badge-row">
            <span class="mini-badge">sovereign mode</span>
            <span class="mini-badge subtle">v2.8</span>
          </div>

          <div class="hero-copy">
            <p class="kicker">connection layer</p>
            <h2>Linking the next human mesh into motion.</h2>
            <p class="lede">
              Establish identity trust, route secure signals, and ground new nodes into a stable
              sovereign fabric designed for calm, fast, human-scale coordination.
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
                <i v-for="n in 8" :key="n" :class="['bar', { active: n <= 6 } ]" />
              </div>
            </div>
            <div class="phase-readout">
              <span>phase lock</span>
              <strong>{{ isOnline ? 'stable' : 'syncing' }}</strong>
            </div>
          </div>

          <div class="mission-panel">
            <div class="mission-header">
              <span>mission queue</span>
              <span class="mission-status">{{ isOnline ? 'clear' : 'warming' }}</span>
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
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const syncProgress = ref(82);
const isOnline = ref(false);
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
  { label: 'identity sync', value: 'active' },
  { label: 'grounding prep', value: 'ready' },
  { label: 'bank anchor', value: 'stable' },
];

const systems = [
  { label: 'identity', value: 'verifying', healthy: true },
  { label: 'grounding', value: 'warming', healthy: true },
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
  router.push('/grounding');
};

onMounted(() => {
  timer = window.setInterval(() => {
    syncProgress.value = (syncProgress.value + 1) % 100;
    if (syncProgress.value >= 95) {
      isOnline.value = true;
    }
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

.bar:nth-child(1),
.bar:nth-child(2) {
  height: 10px;
}

.bar:nth-child(3),
.bar:nth-child(4) {
  height: 13px;
}

.bar:nth-child(5),
.bar:nth-child(6) {
  height: 18px;
}

.bar:nth-child(7),
.bar:nth-child(8) {
  height: 22px;
}

.mission-panel {
  margin-top: 18px;
  padding: 18px 18px 8px;
  border-radius: 18px;
  border: 1px solid rgba(212, 196, 167, 0.12);
  background: rgba(255, 255, 255, 0.02);
}

.mission-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #d8c8a7;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 0.62rem;
}

.mission-status {
  color: #b1e2c7;
}

.mission-panel ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mission-panel li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  color: #f0eadb;
}

.mission-panel li:last-child {
  border-bottom: none;
}

.mission-panel strong {
  color: #d9bd84;
}

.cta-row {
  display: flex;
  gap: 12px;
  margin-top: 22px;
}

.primary,
.secondary {
  appearance: none;
  border: 1px solid rgba(212, 196, 167, 0.24);
  border-radius: 999px;
  padding: 12px 18px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.7rem;
  cursor: pointer;
  transition: transform 180ms ease, border-color 180ms ease, background 180ms ease;
}

.primary {
  flex: 1;
  background: linear-gradient(135deg, #f4e7c6, #c7a56b);
  border-color: rgba(255, 255, 255, 0.18);
  color: #171512;
}

.secondary {
  background: rgba(255, 255, 255, 0.02);
  color: #f1e8d8;
}

.primary:hover,
.secondary:hover {
  transform: translateY(-1px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 22px;
}

.stats-grid article {
  padding: 16px 14px;
  border-radius: 14px;
  border: 1px solid rgba(212, 196, 167, 0.12);
  background: rgba(255, 255, 255, 0.02);
}

.stats-grid span {
  display: block;
  color: #d3bb8d;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.stats-grid strong {
  display: block;
  margin-top: 8px;
  color: #f2eadc;
  font-size: 1.03rem;
}

.visual-panel {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 28px 22px 20px;
}

.orb-wrap {
  display: grid;
  place-items: center;
  min-height: 360px;
}

.orb-core {
  position: relative;
  width: min(260px, 72vw);
  height: min(260px, 72vw);
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(209, 163, 94, 0.15), rgba(48, 55, 62, 0.2) 45%, rgba(13, 13, 15, 0.9) 74%);
  border: 1px solid rgba(212, 196, 167, 0.18);
  box-shadow: inset 0 0 30px rgba(212, 196, 167, 0.09), 0 0 40px rgba(16, 19, 21, 0.3);
}

.orb-core.online {
  box-shadow: inset 0 0 30px rgba(132, 227, 178, 0.2), 0 0 50px rgba(137, 215, 181, 0.1);
}

.orb-ring {
  position: absolute;
  inset: 10%;
  border-radius: 50%;
  border: 1px solid rgba(212, 196, 167, 0.12);
  animation: pulse-ring 4.5s ease-in-out infinite;
}

.ring-a {
  transform: scale(1.1);
}

.ring-b {
  transform: scale(1.28);
  animation-delay: 1.1s;
}

.orb-center {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 48%;
  height: 48%;
  border-radius: 50%;
  background: rgba(9, 10, 11, 0.78);
  border: 1px solid rgba(212, 196, 167, 0.14);
  box-shadow: inset 0 0 18px rgba(255, 255, 255, 0.02);
  text-align: center;
}

.orb-center small {
  color: #d5bb8c;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-size: 0.58rem;
}

.orb-center strong {
  margin-top: 8px;
  font-size: clamp(2rem, 2.8vw, 3.2rem);
  letter-spacing: -0.06em;
  color: #f5efe8;
}

.status-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.status-row > div {
  padding: 12px 14px;
  border: 1px solid rgba(212, 196, 167, 0.12);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.02);
}

.status-row strong {
  display: block;
  margin-top: 8px;
  font-size: 0.95rem;
  color: #f8f2e7;
}

.system-panel {
  padding: 20px 18px 18px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #d5c19d;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.65rem;
}

.system-list {
  list-style: none;
  margin: 18px 0 0;
  padding: 0;
  display: grid;
  gap: 12px;
}

.system-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid rgba(212, 196, 167, 0.08);
  color: #f3ebdb;
}

.value {
  color: #d3c198;
  text-transform: lowercase;
}

.value.healthy {
  color: #a3e4be;
}

@keyframes drift {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(0.9);
    opacity: 0.5;
  }
  50% {
    transform: translate3d(12px, -18px, 0) scale(1.2);
    opacity: 1;
  }
}

@keyframes pulse-ring {
  0%,
  100% {
    transform: scale(0.98);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

@media (max-width: 900px) {
  .interface-grid {
    grid-template-columns: 1fr;
  }

  .signal-rail,
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .telemetry-strip {
    grid-template-columns: 1fr;
  }

  .cta-row {
    flex-direction: column;
  }
}
</style>
