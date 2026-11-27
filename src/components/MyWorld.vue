<template>
  <CContainer
    fluid
    class="home-substrate p-0 bg-black min-vh-100 overflow-hidden font-mono text-white d-flex align-items-center justify-content-center"
  >
    <WelcomeShield v-if="showWelcomeShield" @initialized="handleWelcomeShieldInitialized" />

    <transition name="fade">
      <div
        v-if="isLoading"
        class="loading-overlay fixed-inset z-max bg-black d-flex flex-column align-items-center justify-content-center"
      >
        <div class="glitch-logo mb-4">
          <img
            v-if="!logoFailed"
            src="/images/iologo.png"
            alt="IOPIC"
            width="120"
            class="img-fluid"
            @error="handleLogoError"
          />
          <div v-else class="text-info fw-bold fs-2">IOPIC</div>
        </div>
        <div class="boot-sequence tiny text-info">
          <div v-for="(line, i) in bootLines" :key="i" class="mb-1">{{ line }}</div>
        </div>
        <CSpinner color="info" size="sm" class="mt-4" />
      </div>
    </transition>

    <div v-if="!isLoading" class="portal-manifest animate-in text-center">
      <nav class="myworld-navbar" aria-label="MyWorld navigation">
        <div class="brand-block">
          <span class="brand-mark">IO</span>
          <span class="brand-text">MY WORLD</span>
        </div>
        <div class="nav-links" role="navigation">
          <router-link
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="nav-link-item"
            :class="{ active: isRouteActive(link) }"
          >
            <span class="nav-label">{{ link.label }}</span>
          </router-link>
        </div>
      </nav>

      <div class="hero-section mb-5">
        <h1 class="text-glow text-info italic font-black display-1 mb-0">{{ heroTitle }}</h1>
        <p class="tiny tracking-widest text-zinc-500 uppercase mt-n2">{{ heroSubtitle }}</p>
      </div>

      <MyWorldMap />

      <div class="action-grid d-flex flex-column gap-3 mx-auto" style="max-width: 350px">
        <div class="interaction-preview">
          <div class="preview-header">
            <span class="tiny uppercase text-zinc-500">Node interaction</span>
            <span class="preview-status">{{ activeNodeCount }} live</span>
          </div>
          <div class="preview-message">{{ interactionSummary }}</div>
          <div class="preview-actions">
            <CButton color="info" variant="outline" class="py-2 px-3 tiny fw-black" @click="router.push('/peer-scan')">
              Scan peer
            </CButton>
            <CButton color="dark" variant="outline" class="py-2 px-3 tiny fw-black" @click="router.push('/entity')">
              Open mesh
            </CButton>
          </div>
        </div>

        <CButton
          v-if="!showWelcomeShield"
          color="info"
          variant="outline"
          class="py-3 font-black italic shadow-glow"
          @click="initiateGrounding"
        >
          <i class="bi bi-shield-check me-2"></i>{{ primaryActionLabel }}
        </CButton>

        <CButton
          v-if="isAuthenticated"
          v-for="action in navActions"
          :key="action.label"
          color="info"
          variant="outline"
          class="py-3 font-black italic shadow-glow"
          @click="router.push(action.route)"
        >
          <i :class="['bi', action.icon, 'me-2']"></i>{{ action.label }}
        </CButton>

        <CButton
          v-else
          color="info"
          variant="outline"
          class="py-3 font-black italic shadow-glow"
          @click="router.push('/onboarding')"
        >
          <i class="bi bi-person-bounding-box me-2"></i>{{ completeSightingLabel }}
        </CButton>

        <div v-if="isAuthenticated" class="device-summary-card text-start">
          <div class="device-summary-header">
            <span class="tiny uppercase text-zinc-500">Current device</span>
            <span class="device-status-pill" :class="deviceStatusClass">{{ deviceStatusLabel }}</span>
          </div>
          <div class="device-summary-name">{{ currentDevice?.label || 'This device' }}</div>
          <div class="device-summary-message tiny text-zinc-400">{{ currentDeviceMessage || 'Device trust status pending.' }}</div>
          <CButton color="light" variant="outline" class="mt-3 w-100 fw-black italic" @click="router.push('/mydevices')">
            Manage devices
          </CButton>
        </div>

        <CButton
          color="dark"
          class="py-2 border-zinc-800 tiny font-black text-zinc-500"
          @click="router.push('/10-things-checklist')"
        >
          10 things checklist
        </CButton>

        <CButton color="dark" class="py-2 border-zinc-800 tiny font-black text-zinc-500" @click="router.push('/manifesto')">
          {{ manifestoButtonLabel }}
        </CButton>
      </div>

      <div class="fixed-bottom p-4 d-flex justify-content-between align-items-end pointer-events-none">
        <div class="status-left text-start pointer-events-auto">
          <div class="tiny text-zinc-600 uppercase">{{ systemStateLabel }}</div>
          <div class="small font-black text-success">{{ systemStatus }}</div>
          <div class="tiny text-zinc-600 uppercase mt-2">{{ sightingOriginLabel }}</div>
          <div class="small font-black text-info">{{ currentCountry }}</div>
        </div>
        <div class="status-right text-end pointer-events-auto">
          <div class="tiny text-zinc-600 uppercase">{{ activationDateLabel }}</div>
          <div class="small font-black text-info">{{ activationDate }}</div>
        </div>
      </div>
    </div>

    <div class="atmosphere position-absolute inset-0 z-min pointer-events-none">
      <div class="scan-line-home"></div>
      <div class="pulse-ring"></div>
    </div>
  </CContainer>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '../stores/userStore';
import WelcomeShield from '../components/WelcomeShield.vue';
import MyWorldMap from '../components/MyWorldMap.vue';
import { homeContentConfig } from '../config/homeViewConfig';
import { useHomeActions } from '../composables/useHomeActions';
import { useHomeViewState } from '../composables/useHomeViewState';
import { useDeviceManagement } from '../composables/useDeviceManagement';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const navLinks = [
  { label: 'Interaction', to: '/peer-scan', matches: ['/interaction', '/entity', '/peer-scan', '/scan-qrc'] },
  { label: 'My City', to: '/my-city', matches: ['/my-city', '/mycity'] },
  { label: 'Connections', to: '/connections', matches: ['/connections'] },
  { label: 'My Contacts', to: '/mycontacts', matches: ['/mycontacts'] },
  { label: 'My Groups', to: '/mygroups', matches: ['/mygroups', '/mywifi', '/create-group', '/manage-groups', '/group'] },
  { label: 'My Devices', to: '/mydevices', matches: ['/mydevices'] },
  { label: 'Communication', to: '/communication', matches: ['/communication'] },
  { label: 'Commerce', to: '/commerce', matches: ['/commerce'] },
  { label: 'Banking', to: '/banking', matches: ['/banking'] },
];

const isRouteActive = (target: { to: string; matches: string[] }) =>
  target.matches.includes(route.path) || route.path === target.to;

const showWelcomeShield = ref(true);
const logoFailed = ref(false);

const homeViewState = useHomeViewState(userStore);
const {
  currentCoords,
  currentCountry,
  currentNodeId,
  activationDate,
  systemStatus,
  bootLines,
  isLoading,
  isAuthenticated,
  initialize,
  stop,
} = homeViewState;

const homeActions = useHomeActions(router, userStore);
const {
  primaryActionLabel,
  completeSightingLabel,
  manifestoButtonLabel,
  navActions,
  resolveHomeDestination,
} = homeActions;

const {
  currentDevice,
  currentDeviceStatus,
  currentDeviceMessage,
  listDevices,
} = useDeviceManagement();

const nodeSignals = [
  { id: 'CLE-NODE-09', online: true },
  { id: 'NYC-NODE-17', online: true },
  { id: 'TYO-NODE-31', online: true },
  { id: 'LDN-NODE-42', online: false },
];

const activeNodeCount = computed(() => nodeSignals.filter((node) => node.online).length);
const interactionSummary = computed(() => `Mesh signal stable with ${activeNodeCount.value} sovereign nodes in range.`);
const heroTitle = computed(() => homeContentConfig.hero.title);
const heroSubtitle = computed(() => homeContentConfig.hero.subtitle);
const systemStateLabel = computed(() => homeContentConfig.statusLabels.systemState);
const sightingOriginLabel = computed(() => homeContentConfig.statusLabels.sightingOrigin);
const activationDateLabel = computed(() => homeContentConfig.statusLabels.activationDate);
const deviceStatusLabel = computed(() => currentDeviceStatus.value ? currentDeviceStatus.value.toUpperCase() : 'UNVERIFIED');
const deviceStatusClass = computed(() => ({
  'status-trusted': currentDeviceStatus.value === 'trusted',
  'status-pending': currentDeviceStatus.value === 'pending',
  'status-revoked': currentDeviceStatus.value === 'revoked',
  'status-unknown': !currentDeviceStatus.value,
}));

const handleLogoError = () => {
  logoFailed.value = true;
};

const handleWelcomeShieldInitialized = () => {
  showWelcomeShield.value = false;
};

const initiateGrounding = () => {
  const destination = isAuthenticated.value ? resolveHomeDestination(true) : '/grounding';
  void router.push(destination);
};

onMounted(() => {
  void initialize(homeContentConfig);
  if (isAuthenticated.value) {
    void listDevices();
  }
});

onUnmounted(() => {
  stop();
});
</script>

<style scoped>
.home-substrate {
  background: radial-gradient(circle at center, #0a0a0a 0%, #000 100%);
}

.myworld-navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: min(920px, 100%);
  margin: 0 auto 2.5rem;
  padding: 0.9rem 1.1rem;
  border: 1px solid rgba(0, 229, 255, 0.25);
  border-radius: 999px;
  background: rgba(8, 12, 24, 0.72);
  box-shadow: 0 0 30px rgba(0, 229, 255, 0.08);
  backdrop-filter: blur(12px);
}

.brand-block {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  color: #e2f7ff;
  font-weight: 900;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 50%;
  background: rgba(0, 229, 255, 0.12);
  border: 1px solid rgba(0, 229, 255, 0.35);
  box-shadow: 0 0 20px rgba(0, 229, 255, 0.25);
  font-size: 0.7rem;
  color: #7dd3fc;
}

.brand-text {
  font-size: 0.72rem;
}

.nav-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}

.nav-link-item {
  color: #dbeafe;
  text-decoration: none;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.7);
  padding: 0.6rem 0.9rem;
  border-radius: 999px;
  transition: 0.2s ease;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
}

.nav-link-item:hover,
.nav-link-item.active {
  color: #00131d;
  background: linear-gradient(135deg, #7dd3fc, #a5f3fc);
  border-color: transparent;
  box-shadow: 0 0 18px rgba(125, 211, 252, 0.35);
}

.interaction-preview {
  display: grid;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 1rem;
  background: rgba(8, 15, 25, 0.8);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.preview-status {
  border-radius: 999px;
  padding: 0.25rem 0.55rem;
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(125, 211, 252, 0.18);
  color: #a5f3fc;
  font-size: 0.6rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.preview-message {
  color: rgba(224, 242, 254, 0.8);
  line-height: 1.5;
  font-size: 0.8rem;
}

.preview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.device-summary-card {
  width: 100%;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(103, 232, 249, 0.28);
  border-radius: 1rem;
  padding: 1rem 1rem 0.9rem;
  box-shadow: 0 0 22px rgba(103, 232, 249, 0.12);
}

.device-summary-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.device-summary-name {
  font-size: 1.05rem;
  font-weight: 900;
  color: #e2f7ff;
}

.device-summary-message {
  margin-top: 0.4rem;
  line-height: 1.5;
}

.device-status-pill {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.25rem 0.6rem;
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-weight: 900;
}

.status-trusted {
  background: rgba(34, 197, 94, 0.12);
  color: #86efac;
  border: 1px solid rgba(34, 197, 94, 0.32);
}

.status-pending {
  background: rgba(234, 179, 8, 0.12);
  color: #facc15;
  border: 1px solid rgba(234, 179, 8, 0.3);
}

.status-revoked {
  background: rgba(239, 68, 68, 0.12);
  color: #fca5a5;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.status-unknown {
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
  border: 1px solid rgba(148, 163, 184, 0.3);
}

@media (max-width: 768px) {
  .myworld-navbar {
    flex-direction: column;
    border-radius: 1.2rem;
    padding: 1rem;
  }

  .brand-block {
    letter-spacing: 0.12em;
  }

  .nav-links {
    width: 100%;
  }

  .nav-link-item {
    flex: 1 1 calc(50% - 0.5rem);
    text-align: center;
  }
}

.text-glow {
  text-shadow: 0 0 25px rgba(0, 229, 255, 0.6);
}
.shadow-glow {
  box-shadow: 0 0 40px rgba(0, 229, 255, 0.2) !important;
}
.z-max {
  z-index: 1000;
}
.z-min {
  z-index: 1;
}
.fixed-inset {
  position: fixed;
  inset: 0;
}
.tracking-widest {
  letter-spacing: 0.5em;
}

.font-black {
  font-weight: 900;
}
.italic {
  font-style: italic;
}
.tiny {
  font-size: 0.65rem;
}

.animate-in {
  animation: fadeInUp 1s ease-out;
}
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.glitch-logo {
  animation: glitch 2s infinite;
}
@keyframes glitch {
  0%,
  100% {
    transform: scale(1);
    filter: hue-rotate(0deg);
  }
  50% {
    transform: scale(1.05);
    filter: hue-rotate(180deg) blur(1px);
  }
}

.scan-line-home {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, transparent 50%, rgba(0, 229, 255, 0.02) 50%);
  background-size: 100% 4px;
  pointer-events: none;
}

.pulse-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 1px;
  background: rgba(0, 229, 255, 0.2);
  box-shadow: 0 0 100px 50px rgba(0, 229, 255, 0.1);
  border-radius: 50%;
  animation: pulse-ring 4s infinite;
}
@keyframes pulse-ring {
  0% {
    transform: scale(1);
    opacity: 0.5;
  }
  100% {
    transform: scale(1000);
    opacity: 0;
  }
}
</style>
