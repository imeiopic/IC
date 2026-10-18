<template>
  <div class="audit-container">
    <header class="audit-header">
      <h1>IopicCitizenAuditUI</h1>
      <p class="subtitle">Decentralized 16-Thread Mesh & Planetary Telemetry (WebSocket Live Stream)</p>
      <div class="status-badge" :class="{ secure: isSecure, warning: !isSecure }">
        KERNEL STATUS: {{ systemStatus }} | WS: {{ wsConnectionState }} | KEY: {{ keyStatus }}
      </div>
    </header>

    <main class="audit-content">
      <section class="equation-panel">
        <h2>Equation of State: I = V · R²</h2>
        <div class="metrics-grid">
          <div class="metric-card">
            <span class="label">Intensity (I)</span>
            <span class="value cyan">{{ currentIntensity.toFixed(1) }}%</span>
          </div>
          <div class="metric-card">
            <span class="label">Sovereign Vision (V)</span>
            <span class="value gold">{{ sovereignVision }}</span>
          </div>
          <div class="metric-card">
            <span class="label">Substrate Resistance (R²)</span>
            <span class="value emerald">{{ substrateResistance }}</span>
          </div>
        </div>
      </section>

      <section class="threads-section">
        <h2>16-Thread Execution Mesh Telemetry (Live Feed)</h2>
        <div class="thread-grid">
          <div
            v-for="thread in threads"
            :key="thread.id"
            class="thread-card"
            :style="{ borderColor: thread.color }"
          >
            <div class="thread-header">
              <span class="thread-id">Thread {{ thread.id }}</span>
              <span class="thread-status" :style="{ color: thread.color }">{{ thread.state }}</span>
            </div>
            <h3>{{ thread.name }}</h3>
            <p class="thread-tier">{{ thread.tier }}</p>
            <div class="thread-meter">
              <div class="meter-fill" :style="{ width: thread.load + '%', backgroundColor: thread.color }"></div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="audit-footer">
      <p>Reality State Counter: <code>{{ realityStateCounter }}</code></p>
      <p class="motto">1 World, 1 People, 1 Goal, 1 Reality!</p>
      <p class="signature">By The Architects of iopic.world</p>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'IopicCitizenAuditUI',
  data() {
    return {
      socket: null,
      wsConnectionState: 'DISCONNECTED',
      keyStatus: 'GENERATING...',
      isSecure: true,
      systemStatus: 'VERIFIED SECURE',
      realityStateCounter: '1111111111111111',
      currentIntensity: 84.5,
      sovereignVision: '0001 (Active)',
      substrateResistance: '0000 (Earth Stable)',
      simulationTimer: null,
      transmissionInterval: null,
      sovereignKeyPair: null,
      threads: [
        { id: 1, name: 'Deep Obsidian Core', tier: 'Tier 1: Substrate', color: '#050B14', state: 'STABLE', load: 45 },
        { id: 2, name: 'Solar Gold Anchor', tier: 'Tier 1: Substrate', color: '#F59E0B', state: 'LOCKED', load: 60 },
        { id: 3, name: 'Terrestrial Emerald', tier: 'Tier 1: Substrate', color: '#10B981', state: 'BALANCED', load: 52 },
        { id: 4, name: 'Atmospheric Cobalt', tier: 'Tier 1: Substrate', color: '#1D4ED8', state: 'SHIELDED', load: 40 },
        { id: 5, name: 'Electric Cyan Spark', tier: 'Tier 2: Identity', color: '#38BDF8', state: 'ACTIVE', load: 88 },
        { id: 6, name: 'Vibrant Indigo P2P', tier: 'Tier 2: Identity', color: '#6366F1', state: 'CONNECTED', load: 75 },
        { id: 7, name: 'Magenta Intent', tier: 'Tier 2: Identity', color: '#EC4899', state: 'VERIFIED', load: 68 },
        { id: 8, name: 'Violet Synchronization', tier: 'Tier 2: Identity', color: '#8B5CF6', state: 'SYNCHRONIZED', load: 82 },
        { id: 9, name: 'Amber Flow Logic', tier: 'Tier 3: Economics', color: '#D97706', state: 'SYMMETRIC', load: 55 },
        { id: 10, name: 'Lime Harmonic Dividend', tier: 'Tier 3: Economics', color: '#84CC16', state: 'DISTRIBUTED', load: 50 },
        { id: 11, name: 'Teal Equilibrium', tier: 'Tier 3: Economics', color: '#14B8A6', state: 'SETTLED', load: 62 },
        { id: 12, name: 'Cyan Audit Stream', tier: 'Tier 3: Economics', color: '#06B6D4', state: 'STREAMING', load: 90 },
        { id: 13, name: 'Crimson Shield Defense', tier: 'Tier 4: Defense', color: '#EF4444', state: 'ARMED', load: 95 },
        { id: 14, name: 'Neon Rose Purge', tier: 'Tier 4: Defense', color: '#F43F5E', state: 'STANDBY', load: 30 },
        { id: 15, name: 'Solar Flare Load Balancer', tier: 'Tier 4: Defense', color: '#FBBF24', state: 'OPTIMIZED', load: 65 },
        { id: 16, name: 'Absolute White Convergence', tier: 'Tier 4: Defense', color: '#FFFFFF', state: 'HARMONIZED', load: 100 }
      ]
    }
  },
  mounted() {
    this.initWebSocketTelemetry();
  },
  beforeUnmount() {
    if (this.simulationTimer) {
      clearInterval(this.simulationTimer);
      this.simulationTimer = null;
    }

    if (this.transmissionInterval) {
      clearInterval(this.transmissionInterval);
      this.transmissionInterval = null;
    }

    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  },
  methods: {
    async initSovereignKeys() {
      try {
        if (!window.crypto || !window.crypto.subtle) {
          this.keyStatus = 'UNSUPPORTED';
          return;
        }

        this.sovereignKeyPair = await window.crypto.subtle.generateKey(
          {
            name: 'ECDSA',
            namedCurve: 'P-256'
          },
          true,
          ['sign', 'verify']
        );
        this.keyStatus = 'ACTIVE (P-256)';
      } catch (err) {
        console.error('Failed to generate sovereign cryptographic keys:', err);
        this.keyStatus = 'KEY ERROR';
      }
    },
    async signTelemetryPacket(packetData) {
      if (!this.sovereignKeyPair) {
        return null;
      }

      const canonicalPayload = JSON.stringify({
        realityStateCounter: packetData.realityStateCounter,
        systemStatus: packetData.systemStatus,
        equationOfState: packetData.equationOfState,
        threads: packetData.threads,
        epoch: packetData.epoch
      });

      const encoder = new TextEncoder();
      const signatureBuffer = await window.crypto.subtle.sign(
        {
          name: 'ECDSA',
          hash: { name: 'SHA-256' }
        },
        this.sovereignKeyPair.privateKey,
        encoder.encode(canonicalPayload)
      );

      return Array.from(new Uint8Array(signatureBuffer))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
    },
    initWebSocketTelemetry() {
      const wsUri = window.location.protocol === 'https:' ? 'wss://stream.iopic.world/v1/telemetry' : 'ws://localhost:8787/v1/telemetry';

      if (this.simulationTimer) {
        clearInterval(this.simulationTimer);
        this.simulationTimer = null;
      }

      this.wsConnectionState = 'CONNECTING';
      this.socket = new WebSocket(wsUri);

      this.socket.onopen = async () => {
        this.wsConnectionState = 'LIVE';
        this.isSecure = true;
        this.systemStatus = 'VERIFIED SECURE';

        await this.initSovereignKeys();

        if (this.transmissionInterval) {
          clearInterval(this.transmissionInterval);
        }

        this.transmissionInterval = setInterval(async () => {
          if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            const outgoingPacket = {
              realityStateCounter: this.realityStateCounter,
              systemStatus: this.systemStatus,
              equationOfState: {
                intensity: this.currentIntensity,
                sovereignVision: this.sovereignVision,
                substrateResistance: this.substrateResistance
              },
              threads: this.threads.map((thread) => ({
                id: thread.id,
                load: thread.load,
                state: thread.state
              })),
              epoch: Date.now()
            };

            const signature = await this.signTelemetryPacket(outgoingPacket);

            this.socket.send(JSON.stringify({
              packet: outgoingPacket,
              signature,
              nodeId: '0001_SOVEREIGN_NODE'
            }));
          }
        }, 5000);
      };

      this.socket.onmessage = (event) => {
        try {
          const telemetryData = JSON.parse(event.data);
          this.processTelemetryPacket(telemetryData);
        } catch (err) {
          console.error('Failed to parse incoming telemetry packet:', err);
        }
      };

      this.socket.onerror = (error) => {
        console.warn('WebSocket telemetry stream error, falling back to local mesh simulation:', error);
        this.wsConnectionState = 'SIMULATION ACTIVE';
        this.isSecure = false;
        this.systemStatus = 'SIMULATION ACTIVE';
        this.keyStatus = 'SIMULATION MODE';
        this.startSimulationFallback();
      };

      this.socket.onclose = () => {
        if (this.transmissionInterval) {
          clearInterval(this.transmissionInterval);
          this.transmissionInterval = null;
        }

        if (this.wsConnectionState === 'SIMULATION ACTIVE') {
          return;
        }

        this.wsConnectionState = 'RECONNECTING...';
        this.systemStatus = 'RECONNECTING...';
        this.isSecure = false;

        setTimeout(() => {
          if (!this.socket || this.socket.readyState === WebSocket.CLOSED) {
            this.initWebSocketTelemetry();
          }
        }, 5000);
      };
    },
    processTelemetryPacket(packet) {
      if (packet.intensity !== undefined) this.currentIntensity = Number(packet.intensity);
      if (packet.sovereignVision) this.sovereignVision = packet.sovereignVision;
      if (packet.substrateResistance) this.substrateResistance = packet.substrateResistance;
      if (packet.realityStateCounter) this.realityStateCounter = String(packet.realityStateCounter);
      if (packet.systemStatus) {
        this.systemStatus = packet.systemStatus;
        this.isSecure = packet.systemStatus === 'VERIFIED SECURE';
      }
      if (packet.threads && Array.isArray(packet.threads)) {
        packet.threads.forEach((incomingThread) => {
          const target = this.threads.find((t) => t.id === incomingThread.id);
          if (target) {
            if (incomingThread.load !== undefined) target.load = incomingThread.load;
            if (incomingThread.state) target.state = incomingThread.state;
          }
        });
      }
    },
    startSimulationFallback() {
      if (this.simulationTimer) {
        return;
      }

      this.simulationTimer = setInterval(() => {
        this.currentIntensity = 75 + Math.sin(Date.now() / 1000) * 15;
        this.threads.forEach((thread) => {
          const fluctuation = Math.floor(Math.random() * 10) - 5;
          thread.load = Math.min(100, Math.max(20, thread.load + fluctuation));
        });
      }, 2000);
    }
  }
}
</script>

<style scoped>
.audit-container {
  background-color: #050b14;
  color: #e0f2fe;
  font-family: 'Inter', sans-serif;
  padding: 2rem;
  min-height: 100vh;
}

.audit-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.audit-header h1 {
  font-size: 2.5rem;
  background: linear-gradient(135deg, #38bdf8, #818cf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.25rem;
}

.subtitle {
  color: #94a3b8;
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.status-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.85rem;
  background: rgba(16, 185, 129, 0.2);
  border: 1px solid #10b981;
  color: #10b981;
}

.status-badge.warning {
  background: rgba(239, 68, 68, 0.2);
  border: 1px solid #ef4444;
  color: #ef4444;
}

.audit-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

section h2 {
  font-size: 1.5rem;
  color: #38bdf8;
  margin-bottom: 1.25rem;
  border-bottom: 1px solid rgba(56, 189, 248, 0.2);
  padding-bottom: 0.5rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.metric-card {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(56, 189, 248, 0.3);
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  backdrop-filter: blur(10px);
}

.metric-card .label {
  display: block;
  font-size: 0.9rem;
  color: #94a3b8;
  margin-bottom: 0.5rem;
}

.metric-card .value {
  font-size: 2rem;
  font-weight: bold;
}

.metric-card .value.cyan { color: #38bdf8; }
.metric-card .value.gold { color: #f59e0b; }
.metric-card .value.emerald { color: #10b981; }

.thread-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.thread-card {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid;
  border-radius: 10px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.thread-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  font-weight: bold;
}

.thread-id { color: #94a3b8; }

.thread-card h3 {
  font-size: 1rem;
  color: #f8fafc;
  margin: 0;
}

.thread-tier {
  font-size: 0.75rem;
  color: #64748b;
  margin: 0;
}

.thread-meter {
  background: rgba(30, 41, 59, 0.8);
  height: 6px;
  border-radius: 3px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.meter-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.audit-footer {
  text-align: center;
  margin-top: 4rem;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: #64748b;
  font-size: 0.9rem;
}

.audit-footer code {
  color: #38bdf8;
  background: rgba(30, 41, 59, 0.5);
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
}

.motto {
  margin-top: 0.5rem;
  color: #f59e0b;
  font-weight: 600;
}

.signature {
  margin-top: 0.25rem;
  color: #38bdf8;
}
</style>
