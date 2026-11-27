<template>
  <CContainer fluid class="-master-substrate p-4 bg-black min-vh-100 font-mono text-white">
    <div class="master-interface animate-in">
      <ImeMasterHeader
        :user-id="userId"
        :display-name="displayName"
        :photo-url="user?.photoURL || defaultAvatar"
      />

      <CNav variant="tabs" class="border-zinc-800 mb-4">
        <CNavItem v-for="tab in imeTabs" :key="tab.id">
          <CNavLink
            href="javascript:void(0)"
            :active="activeTab === tab.id"
            @click="setActiveTab(tab.id)"
          >
            <i :class="`${tab.icon} me-2`"></i>{{ tab.label }}
          </CNavLink>
        </CNavItem>
        <CNavItem class="ms-auto">
          <CButton color="link" class="text-warning text-xs text-decoration-none" @click="lockNode">
            STANDBY
          </CButton>
        </CNavItem>
      </CNav>

      <CTabContent>
        <CTabPane role="tabpanel" :visible="activeTab === 'dashboard'">
          <section class="cockpit-controls" :class="{ emergency: alertMode }">
            <div class="status-strip">
              <div class="status-pill" :class="{ on: liveMode }">
                <span class="status-dot"></span>
                {{ liveMode ? 'LIVE ON' : 'LIVE OFF' }}
              </div>
              <div class="status-pill" :class="{ on: meshRelay }">
                <span class="status-dot"></span>
                {{ meshRelay ? 'MESH ONLINE' : 'MESH STANDBY' }}
              </div>
              <div class="status-pill" :class="{ on: sentryArmed }">
                <span class="status-dot"></span>
                {{ sentryArmed ? 'SENTRY ARMED' : 'SENTRY IDLE' }}
              </div>
              <div v-if="alertMode" class="status-pill emergency-pill">
                <span class="status-dot"></span>
                ALERT MODE
              </div>
            </div>

            <div class="mission-board">
              <article class="mission-card primary-brief">
                <span class="mission-label">Mission state</span>
                <strong>{{ alertMode ? 'Elevation in progress' : 'Nominal sovereign operations' }}</strong>
                <p>{{ liveMode ? 'Primary link is live and synchronized with the mesh fabric.' : 'Primary link is held in standby until the signal path is restored.' }}</p>
              </article>

              <article class="mission-card">
                <span class="mission-label">Threat index</span>
                <strong>{{ sentryArmed ? 'Low risk' : 'Standby' }}</strong>
                <p>Perimeter watch {{ sentryArmed ? 'tracking active anomalies' : 'waiting for activation' }}.</p>
              </article>

              <article class="mission-card">
                <span class="mission-label">Operator</span>
                <strong>{{ displayName }}</strong>
                <p>Mesh authority node: {{ userId }}</p>
              </article>
            </div>

            <div class="geo-layer">
              <article class="control-panel earth-panel">
                <div class="panel-header">
                  <p>GOOGLE MAPS</p>
                  <span class="mini-tag">SATELLITE</span>
                </div>
                <div class="earth-map-shell">
                  <div ref="earthMapRef" class="earth-map" aria-label="Google Maps satellite mission map"></div>
                  <div class="geo-overlays">
                    <div v-for="node in geoNodes" :key="node.id" class="geo-node" :class="{ live: node.live }">
                      <span class="geo-node-dot"></span>
                      <div>
                        <strong>{{ node.name }}</strong>
                        <small>{{ node.status }}</small>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>

            <div class="dashboard-layers">
              <article class="control-panel radar-panel">
                <div class="panel-header">
                  <p>RADAR</p>
                  <span class="mini-tag">TRACE</span>
                </div>
                <div class="radar-shell" aria-label="mesh radar">
                  <div class="radar-ring ring-1"></div>
                  <div class="radar-ring ring-2"></div>
                  <div class="radar-ring ring-3"></div>
                  <div class="radar-sweep"></div>
                  <span
                    v-for="point in radarPoints"
                    :key="point.id"
                    class="radar-dot"
                    :style="{
                      left: `${point.x}%`,
                      top: `${point.y}%`,
                      width: `${point.size}px`,
                      height: `${point.size}px`,
                      opacity: point.opacity,
                      animationDelay: `${point.delay}s`,
                    }"
                  />
                  <div class="radar-center">SOV1</div>
                </div>
              </article>

              <article class="control-panel telemetry-panel">
                <div class="panel-header">
                  <p>TELEMETRY</p>
                  <span class="mini-tag">LIVE</span>
                </div>
                <ul class="telemetry-list">
                  <li v-for="row in telemetryRows" :key="row.label">
                    <span>{{ row.label }}</span>
                    <strong>{{ row.value }}</strong>
                    <small :class="{ warning: row.trend === 'warning', critical: row.trend === 'critical' }">{{ row.delta }}</small>
                  </li>
                </ul>
              </article>
            </div>

            <div class="feed-grid">
              <article class="control-panel feed-panel">
                <div class="panel-header">
                  <p>LIVE FEED</p>
                  <span class="mini-tag">{{ liveMode ? 'STREAMING' : 'HOLD' }}</span>
                </div>
                <div class="feed-window camera-window" aria-label="camera feed preview">
                  <div class="feed-overlay">
                    <span>CAM 01</span>
                    <small>{{ liveMode ? 'tracking live' : 'waiting for link' }}</small>
                  </div>
                </div>
              </article>

              <article class="control-panel feed-panel">
                <div class="panel-header">
                  <p>VOICE LINK</p>
                  <span class="mini-tag">{{ meshRelay ? 'CLEAR' : 'QUIET' }}</span>
                </div>
                <div class="voice-window" aria-label="voice comms waveform">
                  <div
                    v-for="bar in voiceWaveform"
                    :key="bar.id"
                    class="wave-bars"
                    :style="{ height: `${bar.height}%`, opacity: bar.opacity }"
                  ></div>
                </div>
              </article>
            </div>

            <div class="control-grid">
              <article class="control-panel primary">
                <div class="panel-header">
                  <p>PRIMARY LINK</p>
                  <button type="button" class="toggle-button" @click="toggleLiveMode">
                    {{ liveMode ? 'DISABLE' : 'ENABLE' }}
                  </button>
                </div>
                <div class="signal-meter" aria-label="signal strength">
                  <span v-for="bar in signalBars" :key="bar" :style="{ height: `${bar}%` }" :class="{ active: liveMode }" />
                </div>
                <strong>{{ liveMode ? 'Sovereign feed active' : 'Feed paused' }}</strong>
              </article>

              <article class="control-panel">
                <div class="panel-header">
                  <p>MESH RELAY</p>
                  <button type="button" class="toggle-button" @click="toggleMeshRelay">
                    {{ meshRelay ? 'DEACTIVATE' : 'ACTIVATE' }}
                  </button>
                </div>
                <ul class="metrics-list">
                  <li><span>Nodes</span><strong>24</strong></li>
                  <li><span>Latency</span><strong>11ms</strong></li>
                  <li><span>Sync</span><strong>{{ meshRelay ? 'Stable' : 'Standby' }}</strong></li>
                </ul>
              </article>

              <article class="control-panel">
                <div class="panel-header">
                  <p>SENTRY MODE</p>
                  <button type="button" class="toggle-button" @click="toggleSentry">
                    {{ sentryArmed ? 'DISARM' : 'ARM' }}
                  </button>
                </div>
                <ul class="metrics-list">
                  <li><span>Threat scan</span><strong>{{ sentryArmed ? 'Live' : 'Paused' }}</strong></li>
                  <li><span>Perimeter</span><strong>Protected</strong></li>
                  <li><span>Escalation</span><strong>Manual</strong></li>
                </ul>
              </article>

              <article class="control-panel">
                <div class="panel-header">
                  <p>OPERATIONS</p>
                  <button type="button" class="toggle-button accent" @click="toggleAlertMode">
                    {{ alertMode ? 'CLEAR ALERT' : 'RAISE ALERT' }}
                  </button>
                </div>
                <ul class="metrics-list">
                  <li><span>Mode</span><strong>{{ alertMode ? 'Elevated' : 'Nominal' }}</strong></li>
                  <li><span>Comms</span><strong>{{ liveMode ? 'Open' : 'Muted' }}</strong></li>
                  <li><span>Operator</span><strong>{{ displayName }}</strong></li>
                </ul>
              </article>
            </div>

            <div class="systems-grid">
              <article class="control-panel health-panel">
                <div class="panel-header">
                  <p>SYSTEM HEALTH</p>
                  <span class="mini-tag">{{ alertMode ? 'ALERT' : 'ALL GREEN' }}</span>
                </div>
                <div class="health-grid">
                  <div v-for="item in healthCards" :key="item.label" class="health-card">
                    <span class="health-label">{{ item.label }}</span>
                    <strong>{{ item.value }}</strong>
                    <small :class="{ warning: item.status === 'warning', critical: item.status === 'critical' }">
                      {{ item.statusText }}
                    </small>
                  </div>
                </div>
              </article>

              <article class="control-panel log-panel">
                <div class="panel-header">
                  <p>COMMAND LOG</p>
                  <span class="mini-tag">LIVE</span>
                </div>
                <ul class="command-log">
                  <li v-for="entry in commandLog" :key="entry.id">
                    <span class="log-time">{{ entry.time }}</span>
                    <span class="log-text">{{ entry.text }}</span>
                  </li>
                </ul>
              </article>
            </div>

            <div class="action-rail">
              <button type="button" class="action-button deploy" @click="deployToCluster()">
                DEPLOY
              </button>
              <button type="button" class="action-button hold" @click="holdOperations()">
                HOLD
              </button>
              <button type="button" class="action-button escalate" @click="escalateOperations()">
                ESCALATE
              </button>
              <button type="button" class="action-button neutral" @click="lockNode">
                STANDBY
              </button>
            </div>

            <div class="popup-rail">
              <button type="button" class="action-button deploy" @click="openLiveChat()">
                OPEN LIVE_CHAT
              </button>
              <button type="button" class="action-button neutral" @click="openMailbox()">
                OPEN MAILBOX
              </button>
            </div>
          </section>

          <ErrorBoundary>
            <ImeDashboard
              :user="user"
              :user-photo="userPhoto"
              @update:globalError="setError"
            />
          </ErrorBoundary>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'myworld'">
          <MyWorld />
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'io-world-market'">
          <IOWorldMarket />
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'clusters'">
          <ErrorBoundary>
            <ImeClusters :user="user" @update:globalError="setError" />
          </ErrorBoundary>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'synapsis'">
          <GlobalSynapsis />
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'locality'">
          <Locality />
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'banks'">
          <ImeBanks />
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'audit-log'">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ErrorBoundary>
              <History />
            </ErrorBoundary>
            <ErrorBoundary>
              <DicClient />
            </ErrorBoundary>
          </div>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'live-chat'">
          <ErrorBoundary>
            <GroupVideoChat />
          </ErrorBoundary>
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'mailbox'">
          <ImeMailbox />
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'dev-team'">
          <IODevTeam />
        </CTabPane>

        <CTabPane role="tabpanel" :visible="activeTab === 'visitors'">
          <ErrorBoundary>
            <VistorLog />
          </ErrorBoundary>
        </CTabPane>
      </CTabContent>
    </div>

    <ImeFooter />
  </CContainer>
</template>
<script setup lang="ts">
import { CButton, CContainer, CNav, CNavItem, CNavLink, CTabContent, CTabPane } from '@coreui/vue';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { auth } from '../firebase';
import { ensureGoogleMapsLoaded } from '../utils/googleMaps';
import { useAuth } from '../useAuth';
import DicClient from './DicClient.vue';
import History from './History.vue';
import ImeFooter from './ime/Footer.vue';
import ImeBanks from './ImeBanks.vue';
import ImeClusters from './ime/Clusters.vue';
import ImeDashboard from './ime/Dashboard.vue';
import ImeMailbox from './ime/Mailbox.vue';
import ImeMasterHeader from './ime/MasterHeader.vue';
import GroupVideoChat from './GroupVideoChat.vue';
import IODevTeam from './IODevTeam.vue';
import IOWorldMarket from './IOWorldMarket.vue';
import Locality from './Locality.vue';
import MyWorld from './MyWorld.vue';
import VistorLog from '../views/VistorLog.vue';
import GlobalSynapsis from '../views/GlobalSynapsis.vue';
import { useGlobalError } from './useGlobalError';
import ErrorBoundary from './common/ErrorBoundary.vue';

const { user } = useAuth();
const { errors, setError, clearError, removeError } = useGlobalError();
const router = useRouter(); // Keep router for lockNode

// Reactive State
const isVerified = ref(true);
const userPhoto = ref(null as string | null); // This would ideally come from user data or a sighting
const defaultAvatar = 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80';
const imeTabs = [
  { id: 'dashboard', label: 'SOVEREIGN_1', icon: 'bi bi-speedometer2' },
  { id: 'myworld', label: 'MYWORLD', icon: 'bi bi-globe2' },
  { id: 'io-world-market', label: 'IO_WORLD_MARKET', icon: 'bi bi-shop-window' },
  { id: 'clusters', label: 'MESH_CLUSTERS', icon: 'bi bi-globe' },
  { id: 'synapsis', label: 'GLOBAL_SYNAPSIS', icon: 'bi bi-globe-central-south-asia' },
  { id: 'locality', label: 'LOCALITY', icon: 'bi bi-geo-alt' },
  { id: 'banks', label: 'BANKS', icon: 'bi bi-bank' },
  { id: 'audit-log', label: 'AUDIT_LOG', icon: 'bi bi-journal-text' },
  { id: 'live-chat', label: 'LIVE_CHAT', icon: 'bi bi-camera-video' },
  { id: 'mailbox', label: 'MAILBOX', icon: 'bi bi-envelope-paper' },
  { id: 'dev-team', label: 'IODEV_TEAM', icon: 'bi bi-people-fill' },
  { id: 'visitors', label: 'VISITORS', icon: 'bi bi-people' },
] as const;
const activeTab = ref<'dashboard' | 'myworld' | 'io-world-market' | 'clusters' | 'synapsis' | 'locality' | 'banks' | 'audit-log' | 'live-chat' | 'mailbox' | 'dev-team' | 'visitors'>('dashboard');
const liveMode = ref(true);
const meshRelay = ref(true);
const sentryArmed = ref(false);
const alertMode = ref(false);
const signalBars = computed(() => {
  const base = [22, 40, 58, 72, 88, 96, 82, 70, 58, 46, 64, 74, 90];

  if (!liveMode.value) {
    return base.map((value) => Math.max(10, value * 0.38));
  }

  if (alertMode.value) {
    return base.map((value, index) => Math.min(100, value + (index % 3 === 0 ? 12 : 8)));
  }

  return base;
});
const earthMapRef = ref<HTMLElement | null>(null);
let earthMap: any = null;
let earthMarker: any = null;
const earthNodeMarkers: any[] = [];
const earthPolylines: any[] = [];

const syncEarthMapState = () => {
  if (!earthMap || !earthNodeMarkers.length) return;

  const markerPalette = {
    sov1: alertMode.value ? '#f87171' : liveMode.value ? '#67e8f9' : '#94a3b8',
    lax: meshRelay.value || alertMode.value ? '#6ee7b7' : '#64748b',
    jfk: sentryArmed.value || alertMode.value ? '#fbbf24' : '#64748b',
    dub: meshRelay.value || alertMode.value ? '#a78bfa' : '#64748b',
  };

  const liveTransparency = alertMode.value ? 1 : liveMode.value ? 0.9 : 0.55;

  earthNodeMarkers.forEach((marker, index) => {
    const nodeId = ['sov1', 'lax', 'jfk', 'dub'][index];
    const palette = markerPalette[nodeId as keyof typeof markerPalette];
    const scale = nodeId === 'sov1' ? (alertMode.value ? 10 : liveMode.value ? 9 : 7) : (meshRelay.value || sentryArmed.value || alertMode.value ? 8 : 6);

    marker.setIcon({
      path: (window as any).google.maps.SymbolPath.CIRCLE,
      scale,
      fillColor: palette,
      fillOpacity: liveTransparency,
      strokeColor: '#ecfeff',
      strokeWeight: 1.5,
    });
  });

  if (earthMarker) {
    earthMarker.setIcon({
      path: (window as any).google.maps.SymbolPath.CIRCLE,
      scale: alertMode.value ? 12 : liveMode.value ? 10 : 8,
      fillColor: alertMode.value ? '#f87171' : '#67e8f9',
      fillOpacity: liveTransparency,
      strokeColor: '#ecfeff',
      strokeWeight: 2,
    });
  }

  if (earthPolylines[0]) {
    earthPolylines[0].setOptions({
      strokeColor: alertMode.value ? '#f87171' : liveMode.value ? '#67e8f9' : '#64748b',
      strokeOpacity: alertMode.value ? 1 : liveMode.value ? 0.8 : 0.45,
      strokeWeight: alertMode.value ? 3 : 2,
    });
  }
};

const geoNodes = computed(() => [
  { id: 'sov1', name: 'SOV1 DC', status: alertMode.value ? 'ELEVATED' : liveMode.value ? 'LIVE' : 'HOLD', live: liveMode.value || alertMode.value },
  { id: 'lax', name: 'LAX NODE', status: meshRelay.value ? 'SYNCED' : 'STANDBY', live: meshRelay.value },
  { id: 'jfk', name: 'JFK NODE', status: sentryArmed.value ? 'WATCHING' : 'STANDBY', live: sentryArmed.value },
  { id: 'dub', name: 'DUB NODE', status: alertMode.value ? 'ESCALATED' : 'SYNCED', live: alertMode.value || meshRelay.value },
]);
const displayName = computed(() => user.value?.displayName || 'Sovereign 1');
const radarPoints = computed(() => [
  { id: 1, x: 18, y: 28, size: 7, opacity: liveMode.value ? 0.9 : 0.5, delay: 0.1 },
  { id: 2, x: 34, y: 52, size: 8, opacity: meshRelay.value ? 0.8 : 0.4, delay: 0.4 },
  { id: 3, x: 52, y: 24, size: 9, opacity: sentryArmed.value ? 0.95 : 0.5, delay: 0.7 },
  { id: 4, x: 70, y: 58, size: 7, opacity: alertMode.value ? 1 : 0.8, delay: 1.2 },
  { id: 5, x: 80, y: 35, size: 8, opacity: liveMode.value ? 0.8 : 0.35, delay: 1.5 },
  { id: 6, x: 52, y: 72, size: 8, opacity: meshRelay.value ? 0.88 : 0.45, delay: 0.9 },
  { id: 7, x: 28, y: 70, size: 6, opacity: sentryArmed.value ? 0.7 : 0.2, delay: 0.5 },
]);
const telemetryRows = computed(() => [
  { label: 'Mesh drift', value: alertMode.value ? '0.31°' : '0.13°', delta: alertMode.value ? '+0.08' : '+0.02', trend: alertMode.value ? 'critical' : 'ok' },
  { label: 'Relay band', value: liveMode.value ? (meshRelay.value ? 'Open' : 'Recovering') : 'Muted', delta: liveMode.value ? (meshRelay.value ? 'Stable' : 'Recovering') : 'Paused', trend: liveMode.value ? (meshRelay.value ? 'ok' : 'warning') : 'warning' },
  { label: 'Sentry scan', value: sentryArmed.value ? 'Armed' : 'Standby', delta: sentryArmed.value ? 'Tracking' : 'Idle', trend: sentryArmed.value ? 'ok' : 'warning' },
  { label: 'Alert state', value: alertMode.value ? 'Elevated' : 'Nominal', delta: alertMode.value ? 'Escalated' : 'Nominal', trend: alertMode.value ? 'critical' : 'ok' },
]);
const healthCards = computed(() => [
  { label: 'Orbital link', value: liveMode.value ? '98%' : '62%', status: liveMode.value ? 'ok' : 'warning', statusText: liveMode.value ? 'Stable' : 'Hold' },
  { label: 'Mesh sync', value: meshRelay.value ? '11ms' : '42ms', status: meshRelay.value ? 'ok' : 'warning', statusText: meshRelay.value ? 'Fast' : 'Drifting' },
  { label: 'Threat scan', value: sentryArmed.value ? 'Armed' : 'Standby', status: sentryArmed.value ? 'ok' : 'warning', statusText: sentryArmed.value ? 'Watching' : 'Idle' },
  { label: 'Alert state', value: alertMode.value ? 'Elevated' : 'Nominal', status: alertMode.value ? 'critical' : 'ok', statusText: alertMode.value ? 'Escalated' : 'Nominal' },
]);
const commandLog = ref([
  { id: 1, time: '00:01', text: 'Sovereign link initialized.' },
  { id: 2, time: '00:07', text: 'Mesh relay synchronized.' },
  { id: 3, time: '00:12', text: 'Perimeter watch online.' },
]);
const voiceWaveform = computed(() =>
  Array.from({ length: 18 }, (_, index) => {
    const baseHeight = meshRelay.value ? (index % 5) * 12 + 28 : 12 + (index % 3) * 8;
    const drift = alertMode.value ? 12 : 0;
    return {
      id: index + 1,
      height: Math.max(16, Math.min(100, baseHeight + drift)),
      opacity: meshRelay.value ? 0.75 + ((index % 4) * 0.06) : 0.38,
    };
  })
);

const addLogEntry = (text: string) => {
  const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  commandLog.value = [{ id: Date.now(), time: stamp, text }, ...commandLog.value].slice(0, 6);
};

const syncSovereignState = () => {
  if (alertMode.value) {
    liveMode.value = true;
    meshRelay.value = true;
    sentryArmed.value = true;
    return;
  }

  if (!liveMode.value) {
    meshRelay.value = false;
    return;
  }

  if (sentryArmed.value) {
    meshRelay.value = true;
  }
};

const setLiveMode = (enabled: boolean) => {
  if (liveMode.value === enabled && !alertMode.value) {
    addLogEntry(enabled ? 'Primary link already active.' : 'Primary link already paused.');
    return;
  }

  liveMode.value = enabled;
  syncSovereignState();

  if (!enabled) {
    addLogEntry('Primary link disabled. Mesh relay dropped to standby.');
    return;
  }

  addLogEntry('Primary link enabled.');
};

const setMeshRelay = (enabled: boolean) => {
  meshRelay.value = enabled;

  if (enabled && !liveMode.value) {
    liveMode.value = true;
  }

  syncSovereignState();
  addLogEntry(enabled ? 'Mesh relay activated.' : 'Mesh relay deactivated.');
};

const setSentryMode = (armed: boolean) => {
  sentryArmed.value = armed;
  syncSovereignState();
  addLogEntry(armed ? 'Sentry mode armed.' : 'Sentry mode idle.');
};

const setAlertMode = (enabled: boolean) => {
  const wasAlerting = alertMode.value;
  alertMode.value = enabled;
  syncSovereignState();

  if (enabled) {
    addLogEntry('Alert raised: elevated operations.');
    return;
  }

  if (wasAlerting) {
    addLogEntry('Alert mode cleared.');
  }
};

const toggleLiveMode = () => {
  setLiveMode(!liveMode.value);
};

const toggleMeshRelay = () => {
  setMeshRelay(!meshRelay.value);
};

const toggleSentry = () => {
  setSentryMode(!sentryArmed.value);
};

const toggleAlertMode = () => {
  setAlertMode(!alertMode.value);
};

const setActiveTab = (tab: string) => {
  const tabId = imeTabs.some((item) => item.id === tab) ? tab : 'dashboard';
  activeTab.value = tabId as typeof activeTab.value;

  if (typeof window !== 'undefined') {
    window.history.replaceState(null, '', `#${tabId}`);
  }
};

const deployToCluster = () => {
  setActiveTab('clusters');
  addLogEntry('Deployment routed to mesh clusters.');
};

const holdOperations = () => {
  setLiveMode(false);
  setActiveTab('dashboard');
};

const escalateOperations = () => {
  setAlertMode(true);
  setActiveTab('audit-log');
};

const openLiveChat = () => {
  setActiveTab('live-chat');

  if (!openNewWindow('/meetme', 'MEETME')) {
    router.push('/meetme');
    addLogEntry('MeetMe route opened in-app as a safe fallback.');
  }
};

const openMailbox = () => {
  setActiveTab('mailbox');
  router.push({ path: '/ime', hash: '#mailbox' });
  addLogEntry('Mailbox tab opened.');
};

const openNewWindow = (route: string, label: string) => {
  if (typeof window === 'undefined') return false;

  const target = new URL(route, window.location.origin).toString();
  const popup = window.open(target, label, 'noopener,noreferrer,width=1400,height=900');

  if (popup) {
    addLogEntry(`${label} opened in a new window.`);
    return true;
  }

  addLogEntry(`${label} blocked by the browser popup policy. Falling back to the in-app route.`);
  return false;
};

const syncActiveTabFromHash = () => {
  if (typeof window === 'undefined') return;

  const hashTab = window.location.hash.replace('#', '').trim();
  if (imeTabs.some((item) => item.id === hashTab)) {
    activeTab.value = hashTab as typeof activeTab.value;
    return;
  }

  activeTab.value = 'dashboard';
  window.history.replaceState(null, '', '#dashboard');
};

// Computed Properties
const userId = computed(() => user.value?.uid?.substring(0, 8) || 'SOV1');

watch(
  user,
  (newUser: any | null) => {
    if (newUser) {
      userPhoto.value = newUser.photoURL || null;
    } else {
      userPhoto.value = null;
    }
  },
  { immediate: true }
);

const initEarthMap = async () => {
  if (!earthMapRef.value) return;

  try {
    const mapsReady = await ensureGoogleMapsLoaded(['places', 'geometry']);

    if (!earthMapRef.value || !mapsReady || !(window as any).google?.maps?.Map) {
      return;
    }

    earthMap = new (window as any).google.maps.Map(earthMapRef.value, {
      center: { lat: 38.9072, lng: -77.0369 },
      zoom: 3,
      mapTypeId: (window as any).google.maps.MapTypeId.SATELLITE,
      disableDefaultUI: true,
      clickableIcons: false,
      fullscreenControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      zoomControl: false,
      backgroundColor: '#020b13',
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#071b2a' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#88d4f2' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#071b2a' }] },
        { featureType: 'water', stylers: [{ color: '#0b2f46' }] },
        { featureType: 'landscape', stylers: [{ color: '#112f3d' }] },
        { featureType: 'road', stylers: [{ visibility: 'off' }] },
        { featureType: 'transit', stylers: [{ visibility: 'off' }] },
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
      ],
    });

    const nodePositions = [
      { id: 'sov1', position: { lat: 38.9072, lng: -77.0369 }, color: '#67e8f9' },
      { id: 'lax', position: { lat: 34.0522, lng: -118.2437 }, color: '#6ee7b7' },
      { id: 'jfk', position: { lat: 40.7128, lng: -74.0060 }, color: '#fbbf24' },
      { id: 'dub', position: { lat: 53.3498, lng: -6.2603 }, color: '#a78bfa' },
    ];

    const routePath = nodePositions.map((point) => point.position);
    earthPolylines.push(
      new (window as any).google.maps.Polyline({
        path: routePath,
        map: earthMap,
        geodesic: true,
        strokeColor: '#67e8f9',
        strokeOpacity: 0.8,
        strokeWeight: 2,
      })
    );

    nodePositions.forEach((node) => {
      const marker = new (window as any).google.maps.Marker({
        position: node.position,
        map: earthMap,
        title: node.id.toUpperCase(),
        icon: {
          path: (window as any).google.maps.SymbolPath.CIRCLE,
          scale: node.id === 'sov1' ? 9 : 7,
          fillColor: node.color,
          fillOpacity: 1,
          strokeColor: '#ecfeff',
          strokeWeight: 1,
        },
      });
      earthNodeMarkers.push(marker);
    });

    earthMarker = new (window as any).google.maps.Marker({
      position: { lat: 38.9072, lng: -77.0369 },
      map: earthMap,
      title: 'Sovereign 1',
      icon: {
        path: (window as any).google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#67e8f9',
        fillOpacity: 1,
        strokeColor: '#ecfeff',
        strokeWeight: 2,
      },
    });
  } catch (error) {
    console.warn('Earth map failed to initialize:', error);
  }
};

const playWelcomeMessage = () => {
  console.log('Sovereign 1 cockpit online. Global sensing confirmed.');
};

playWelcomeMessage();
watch([liveMode, meshRelay, sentryArmed, alertMode], () => {
  syncSovereignState();
  syncEarthMapState();
}, { flush: 'post' });

onMounted(() => {
  syncActiveTabFromHash();
  initEarthMap();
  syncEarthMapState();

  window.addEventListener('hashchange', syncActiveTabFromHash);
});

onUnmounted(() => {
  window.removeEventListener('hashchange', syncActiveTabFromHash);
  if (earthMarker) {
    earthMarker.setMap(null);
  }
  earthNodeMarkers.forEach((marker) => marker.setMap(null));
  earthPolylines.forEach((line) => line.setMap(null));
});

const lockNode = async () => {
  try {
    clearError();
    isVerified.value = true;
    router.push('/ime');
  } catch (error) {
    setError('COCKPIT_STANDBY_FAILURE');
    console.error('Cockpit standby error:', error);
  }
};
</script>

<style scoped>
.master-interface {
  border: 1px solid rgba(103, 232, 249, 0.2);
  border-radius: 24px;
  background: linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(9, 18, 30, 0.96));
  box-shadow: 0 22px 60px rgba(2, 6, 23, 0.42);
  overflow: hidden;
}

.cockpit-controls {
  display: grid;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.status-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.2rem;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem 0.8rem;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.88);
  color: rgba(226, 247, 255, 0.72);
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.status-pill.on {
  border-color: rgba(45, 212, 191, 0.5);
  background: rgba(17, 94, 89, 0.28);
  color: #d1fae5;
}

.cockpit-controls.emergency {
  border: 1px solid rgba(248, 113, 113, 0.32);
  border-radius: 16px;
  padding: 0.4rem;
  background: linear-gradient(180deg, rgba(127, 29, 29, 0.18), rgba(15, 23, 42, 0.72));
  box-shadow: inset 0 0 18px rgba(248, 113, 113, 0.08);
}

.status-pill.emergency-pill {
  border-color: rgba(248, 113, 113, 0.5);
  background: rgba(127, 29, 29, 0.32);
  color: #fee2e2;
}

.status-dot {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  background: #f87171;
  box-shadow: 0 0 12px rgba(248, 113, 113, 0.7);
}

.status-pill.on .status-dot {
  background: #34d399;
  box-shadow: 0 0 14px rgba(52, 211, 153, 0.75);
}

.mission-board {
  display: grid;
  grid-template-columns: 1.4fr 0.8fr 0.8fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.mission-card {
  padding: 1rem 1.1rem;
  border-radius: 18px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(8, 15, 25, 0.88);
  box-shadow: 0 10px 24px rgba(2, 6, 23, 0.18);
}

.mission-card.primary-brief {
  background: linear-gradient(135deg, rgba(9, 20, 34, 0.96), rgba(6, 78, 96, 0.72));
  border-color: rgba(34, 211, 238, 0.42);
}

.mission-label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #67e8f9;
}

.mission-card strong {
  display: block;
  font-size: clamp(1.1rem, 1.8vw, 1.7rem);
  color: #f8fdff;
}

.mission-card p {
  margin: 0.5rem 0 0;
  color: rgba(226, 247, 255, 0.72);
  font-size: 0.82rem;
  line-height: 1.5;
}

.geo-layer {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.earth-panel {
  min-height: 300px;
}

.earth-map-shell {
  position: relative;
}

.earth-map {
  width: 100%;
  min-height: 220px;
  border-radius: 18px;
  border: 1px solid rgba(103, 232, 249, 0.2);
  background:
    radial-gradient(circle at center, rgba(34, 211, 238, 0.16), rgba(2, 6, 23, 0.14) 32%, rgba(2, 6, 23, 1) 72%),
    linear-gradient(135deg, rgba(8, 15, 25, 1), rgba(12, 26, 38, 0.9));
  box-shadow: inset 0 0 30px rgba(103, 232, 249, 0.08);
  overflow: hidden;
}

.geo-overlays {
  position: absolute;
  right: 0.75rem;
  top: 0.75rem;
  display: grid;
  gap: 0.5rem;
  z-index: 2;
}

.geo-node {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.6rem;
  border-radius: 999px;
  border: 1px solid rgba(103, 232, 249, 0.2);
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(4px);
}

.geo-node.live {
  border-color: rgba(110, 231, 183, 0.45);
}

.geo-node strong {
  display: block;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #e0f2fe;
}

.geo-node small {
  display: block;
  font-size: 0.6rem;
  letter-spacing: 0.09em;
  color: #a7f3d0;
  text-transform: uppercase;
}

.geo-node-dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: #67e8f9;
  box-shadow: 0 0 12px rgba(103, 232, 249, 0.85);
}

.geo-node.live .geo-node-dot {
  background: #6ee7b7;
  box-shadow: 0 0 12px rgba(110, 231, 183, 0.85);
}

.dashboard-layers {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.radar-panel,
.telemetry-panel {
  min-height: 250px;
}

.radar-shell {
  position: relative;
  width: 100%;
  aspect-ratio: 1.1;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(103, 232, 249, 0.2);
  background:
    radial-gradient(circle at center, rgba(34, 211, 238, 0.12), transparent 45%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(8, 15, 25, 1));
}

.radar-ring {
  position: absolute;
  inset: 12%;
  border: 1px solid rgba(103, 232, 249, 0.22);
  border-radius: 50%;
}

.ring-1 { inset: 18%; }
.ring-2 { inset: 32%; }
.ring-3 { inset: 46%; }

.radar-sweep {
  position: absolute;
  inset: 0;
  background: conic-gradient(from 0deg, rgba(34, 211, 238, 0), rgba(34, 211, 238, 0.6), rgba(34, 211, 238, 0));
  animation: sweep 6s linear infinite;
}

.radar-dot {
  position: absolute;
  border-radius: 50%;
  background: rgba(103, 232, 249, 0.9);
  box-shadow: 0 0 14px rgba(103, 232, 249, 0.8);
  animation: blink 2.2s ease-in-out infinite alternate;
}

.radar-center {
  position: absolute;
  inset: 50% auto auto 50%;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 1px solid rgba(103, 232, 249, 0.4);
  background: rgba(2, 6, 23, 0.88);
  color: #dff8ff;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  font-weight: 800;
}

.telemetry-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.7rem;
}

.telemetry-list li {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem 0.6rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(103, 232, 249, 0.12);
  color: rgba(226, 247, 255, 0.8);
}

.telemetry-list strong {
  color: #ecfeff;
  font-size: 0.9rem;
}

.telemetry-list small {
  color: #86efac;
  font-size: 0.7rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.telemetry-list small.warning {
  color: #fbbf24;
}

.telemetry-list small.critical {
  color: #fca5a5;
}

.control-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.control-panel {
  background: rgba(8, 15, 25, 0.88);
  border: 1px solid rgba(103, 232, 249, 0.2);
  border-radius: 18px;
  padding: 1rem;
  box-shadow: 0 14px 30px rgba(2, 6, 23, 0.22);
}

.control-panel.primary {
  border-color: rgba(34, 211, 238, 0.4);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.panel-header p {
  margin: 0;
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #67e8f9;
}

.toggle-button {
  padding: 0.45rem 0.7rem;
  border: 1px solid rgba(103, 232, 249, 0.26);
  border-radius: 999px;
  background: rgba(103, 232, 249, 0.08);
  color: #dff8ff;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
}

.toggle-button.accent {
  border-color: rgba(251, 191, 36, 0.3);
  background: rgba(251, 191, 36, 0.1);
  color: #fde68a;
}

.signal-meter {
  display: flex;
  align-items: end;
  gap: 0.2rem;
  height: 82px;
  padding: 0.6rem 0.4rem;
  margin-bottom: 0.85rem;
  border-radius: 12px;
  background: rgba(2, 6, 23, 0.8);
  border: 1px solid rgba(103, 232, 249, 0.14);
}

.signal-meter span {
  flex: 1;
  border-radius: 999px 999px 0 0;
  background: linear-gradient(180deg, rgba(148, 163, 184, 0.3), rgba(148, 163, 184, 0.8));
  transition: all 0.2s ease;
}

.signal-meter span.active {
  background: linear-gradient(180deg, rgba(34, 211, 238, 0.35), rgba(34, 211, 238, 1));
}

.control-panel strong {
  color: #f8fdff;
  font-size: 1rem;
}

.metrics-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.55rem;
}

.metrics-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(148, 163, 184, 0.14);
  color: rgba(226, 247, 255, 0.76);
  font-size: 0.83rem;
}

.metrics-list strong {
  color: #ecfeff;
  font-size: 0.85rem;
}

.cockpit-controls.emergency {
  border: 1px solid rgba(248, 113, 113, 0.35);
  border-radius: 18px;
  padding: 0.8rem;
  background: rgba(127, 29, 29, 0.12);
  box-shadow: inset 0 0 20px rgba(248, 113, 113, 0.08);
}

.emergency-pill {
  border-color: rgba(248, 113, 113, 0.45);
  background: rgba(127, 29, 29, 0.2);
  color: #fecaca;
}

.systems-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1rem;
}

.feed-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.feed-panel {
  min-height: 220px;
}

.feed-window,
.voice-window {
  position: relative;
  overflow: hidden;
  border-radius: 14px;
  border: 1px solid rgba(103, 232, 249, 0.2);
  background: rgba(2, 6, 23, 0.8);
}

.camera-window {
  min-height: 160px;
  background:
    linear-gradient(135deg, rgba(14, 116, 144, 0.18), rgba(2, 6, 23, 0.96)),
    radial-gradient(circle at 25% 25%, rgba(103, 232, 249, 0.14), transparent 26%),
    rgba(2, 6, 23, 0.9);
}

.camera-window::before,
.camera-window::after {
  content: '';
  position: absolute;
  inset: 12% 18%;
  border: 1px solid rgba(103, 232, 249, 0.2);
  border-radius: 50%;
}

.camera-window::after {
  inset: 26% 32%;
}

.feed-overlay {
  position: absolute;
  left: 0.85rem;
  right: 0.85rem;
  bottom: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.45rem 0.7rem;
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.7);
  border: 1px solid rgba(103, 232, 249, 0.16);
  color: #dff8ff;
}

.feed-overlay span {
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.feed-overlay small {
  color: #a7f3d0;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.voice-window {
  min-height: 160px;
  display: flex;
  align-items: end;
  justify-content: center;
  gap: 0.3rem;
  padding: 1rem 0.8rem;
  background: linear-gradient(180deg, rgba(8, 15, 25, 0.96), rgba(13, 32, 41, 0.9));
}

.wave-bars {
  flex: 1;
  border-radius: 999px 999px 0 0;
  background: linear-gradient(180deg, rgba(103, 232, 249, 0.5), rgba(34, 211, 238, 1));
  box-shadow: 0 0 12px rgba(103, 232, 249, 0.4);
  animation: pulse-bars 1.4s ease-in-out infinite alternate;
}

.health-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.75rem;
}

.health-card {
  display: grid;
  gap: 0.2rem;
  padding: 0.7rem;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(103, 232, 249, 0.14);
}

.health-label {
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(226, 247, 255, 0.74);
}

.health-card strong {
  font-size: 1.2rem;
}

.health-card small {
  color: #86efac;
}

.health-card small.warning {
  color: #fbbf24;
}

.health-card small.critical {
  color: #fca5a5;
}

.mini-tag {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #67e8f9;
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 999px;
  padding: 0.28rem 0.5rem;
  background: rgba(103, 232, 249, 0.08);
}

.action-rail,
.popup-rail {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.popup-rail {
  margin-top: 0.75rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.action-button {
  border: 1px solid rgba(103, 232, 249, 0.26);
  border-radius: 12px;
  padding: 0.9rem 0.8rem;
  background: rgba(15, 23, 42, 0.84);
  color: #e0f2fe;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
  box-shadow: 0 10px 20px rgba(2, 6, 23, 0.18);
}

.action-button:hover,
.action-button:focus-visible {
  transform: translateY(-1px);
  box-shadow: 0 14px 26px rgba(34, 211, 238, 0.12);
}

.action-button.deploy {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.3);
  color: #d1fae5;
}

.action-button.hold {
  background: rgba(251, 191, 36, 0.12);
  border-color: rgba(251, 191, 36, 0.3);
  color: #fef3c7;
}

.action-button.escalate {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.34);
  color: #fecaca;
}

.action-button.neutral {
  background: rgba(103, 232, 249, 0.08);
  border-color: rgba(103, 232, 249, 0.28);
  color: #dff8ff;
}

.command-log {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.65rem;
}

.command-log li {
  display: grid;
  grid-template-columns: 52px 1fr;
  gap: 0.65rem;
  padding: 0.55rem 0.6rem;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(103, 232, 249, 0.12);
  font-size: 0.8rem;
}

.log-time {
  color: #67e8f9;
  font-weight: 700;
}

.log-text {
  color: rgba(226, 247, 255, 0.8);
}

@keyframes sweep {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes blink {
  from {
    transform: scale(0.9);
    opacity: 0.5;
  }
  to {
    transform: scale(1.3);
    opacity: 1;
  }
}

@keyframes pulse-bars {
  from {
    opacity: 0.55;
    transform: scaleY(0.82);
  }
  to {
    opacity: 1;
    transform: scaleY(1.08);
  }
}

@media (max-width: 768px) {
  .status-strip {
    flex-direction: column;
    align-items: stretch;
  }

  .status-pill {
    justify-content: center;
  }

  .mission-board,
  .dashboard-layers,
  .systems-grid,
  .feed-grid,
  .action-rail,
  .popup-rail {
    grid-template-columns: 1fr;
  }
}
</style>
