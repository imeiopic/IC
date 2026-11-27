<template>
  <nav class="io-navbar">
    <div class="nav-left">
      <div class="brand-mark">
        <span class="brand-core"></span>
      </div>
      <div class="brand-text">
        <div class="brand-title">IOPIC</div>
        <div class="brand-subtitle">VIRTUAL REAL EARTH</div>
        <div class="brand-tagline">1 World 1 People 1 Goal 1 Reality!</div>
      </div>
    </div>

    <div class="nav-center">
      <div class="status-pill">
        <span class="status-dot"></span>
        <span>16/16 SYNCH</span>
      </div>
      <div class="status-pill subtle">
        <span>Mesh Node: {{ truncatedUid }}</span>
      </div>
    </div>

    <div class="nav-right">
      <div class="status-pill accent">
        <span class="lock-icon">⛨</span>
        <span>SUID_ACTIVE</span>
      </div>
      <div class="nav-links">
        <router-link to="/about" class="nav-link">About</router-link>
        <router-link to="/mission" class="nav-link">Mission</router-link>

        <div class="events-menu">
          <details class="events-details">
            <summary class="nav-link events-trigger">Events</summary>
            <div class="events-panel">
              <router-link to="/issac-collaborative" class="nav-link sub-link">ISSAC Collaborative</router-link>
              <router-link to="/developer-onboarding" class="nav-link sub-link">Developer Onboarding</router-link>
              <router-link to="/iowb" class="nav-link sub-link">IOWB</router-link>
              <router-link to="/iowb-dashboard" class="nav-link sub-link">IOWB Dashboard</router-link>
              <router-link to="/iowb-programs" class="nav-link sub-link">IOWB Programs</router-link>
              <router-link to="/iowb-funding" class="nav-link sub-link">IOWB Funding</router-link>
              <router-link to="/iowb-charter" class="nav-link sub-link">IOWB Charter</router-link>
              <router-link to="/funding" class="nav-link sub-link">Funding</router-link>
              <router-link to="/invest" class="nav-link sub-link">Invest</router-link>
              <router-link to="/wall-of-honor" class="nav-link sub-link">Wall of Honor</router-link>
            </div>
          </details>
        </div>

        <router-link to="/usermanual" class="nav-link">User Manual</router-link>
        <router-link to="/constitution" class="nav-link">Constitution</router-link>
        <router-link to="/1-true-law" class="nav-link">One True Law</router-link>
        <router-link to="/docs" class="nav-link">SysDocs</router-link>
        <router-link to="/pinchin" class="nav-link pinchin-link">PinchIn</router-link>
      </div>
      <button class="menu-toggle" type="button" @click="emit('open-profile')">[=]</button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useMeshStore } from '@/stores/meshStore';

const props = defineProps<{
  user: any | null;
  role: string | null;
  shieldActive: boolean;
}>();

const mesh = useMeshStore();
const router = useRouter();
const emit = defineEmits(['logout', 'open-profile', 'open-rider', 'open-driver']);

const goToIme = () => {
  router.push('/ime');
};

const truncatedUid = computed(() => props.user?.uid?.substring(0, 8) ?? 'ANONYMOUS');

</script>

<style scoped>
.io-navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 1.1rem;
  background: rgba(3, 7, 18, 0.92);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(0, 240, 255, 0.25);
  box-shadow: 0 0 0 1px rgba(255,255,255,0.03) inset;
  color: #f8fafc;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  position: sticky;
  top: 0;
  z-index: 60;
}

.nav-left, .nav-center, .nav-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-mark {
  width: 1.2rem;
  height: 1.2rem;
  border-radius: 50%;
  border: 1px solid rgba(96, 165, 250, 0.82);
  box-shadow: 0 0 12px rgba(96, 165, 250, 0.28);
  display: grid;
  place-items: center;
  background: radial-gradient(circle at center, rgba(96, 165, 250, 0.18), rgba(15, 23, 42, 0.2));
}

.brand-core {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: linear-gradient(135deg, #7dd3fc 0%, #a78bfa 52%, #fbbf24 100%);
  box-shadow: 0 0 12px rgba(125, 211, 252, 0.65);
}

.brand-title {
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.3em;
  color: #f8fafc;
  text-transform: uppercase;
}

.brand-subtitle {
  font-size: 0.58rem;
  letter-spacing: 0.2em;
  color: #93c5fd;
  text-transform: uppercase;
}

.brand-tagline {
  font-size: 0.5rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(186, 230, 253, 0.9);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.08);
  font-size: 0.72rem;
  color: #e2e8f0;
  white-space: nowrap;
}

.status-pill.accent {
  color: #f59e0b;
  border-color: rgba(245, 158, 11, 0.35);
}

.status-pill.subtle {
  color: #7dd3fc;
}

.status-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 8px #22c55e;
}

.lock-icon {
  font-size: 0.8rem;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.events-menu {
  position: relative;
}

.events-details {
  position: relative;
}

.events-details summary {
  list-style: none;
  cursor: pointer;
}

.events-details summary::-webkit-details-marker {
  display: none;
}

.events-panel {
  position: absolute;
  top: calc(100% + 0.75rem);
  left: 0;
  display: flex;
  flex-direction: column;
  min-width: 220px;
  padding: 0.65rem;
  border: 1px solid rgba(103, 232, 249, 0.22);
  background: rgba(2, 6, 23, 0.96);
  border-radius: 0.7rem;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.35);
  z-index: 10;
}

.nav-link {
  color: #f8fafc;
  text-decoration: none;
  font-size: 0.74rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transition: color 0.2s ease, text-shadow 0.2s ease;
}

.nav-link:hover {
  color: #00f0ff;
  text-shadow: 0 0 8px rgba(0, 240, 255, 0.25);
}

.events-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.events-trigger::after {
  content: '▾';
  font-size: 0.72rem;
  color: #7dd3fc;
}

.sub-link {
  padding: 0.55rem 0.65rem;
  color: #dbeafe;
  border-radius: 0.45rem;
  font-size: 0.68rem;
  letter-spacing: 0.1em;
}

.sub-link:hover {
  color: #00f0ff;
  background: rgba(14, 116, 144, 0.15);
}

.pinchin-link {
  color: #fbbf24;
  text-shadow: 0 0 8px rgba(251, 191, 36, 0.2);
}

.menu-toggle {
  border: 1px solid rgba(0, 240, 255, 0.3);
  background: rgba(255,255,255,0.05);
  color: #fff;
  padding: 0.35rem 0.6rem;
  border-radius: 0.4rem;
  cursor: pointer;
}

@media (max-width: 960px) {
  .io-navbar {
    flex-wrap: wrap;
    justify-content: center;
  }

  .nav-center {
    order: 3;
    width: 100%;
    justify-content: center;
  }
}
</style>