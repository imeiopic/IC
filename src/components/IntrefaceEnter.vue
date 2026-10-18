<template>
  <div class="gateway-container">
    <div class="mesh-sphere">
      <header class="gateway-header">
        <h1>iopic.world</h1>
        <p class="subtitle">Global Mesh Gateway Portal</p>
      </header>

      <main class="portal-core">
        <div class="golden-doors" :class="{ 'is-open': isOpen }" @click="togglePortal">
          <div class="door left-door"></div>
          <div class="portal-eye">
            <span class="status-binary">{{ realityStateCounter }}</span>
            <span class="action-text">{{ isOpen ? 'CONNECTED' : 'INITIALIZE HANDSHAKE' }}</span>
          </div>
          <div class="door right-door"></div>
        </div>

        <div class="telemetry-panel">
          <div class="metric">
            <span class="label">Substrate State:</span>
            <span class="value">0000 (Earth Active)</span>
          </div>
          <div class="metric">
            <span class="label">Sovereign Node:</span>
            <span class="value">{{ nodeStatus }}</span>
          </div>
          <div class="metric">
            <span class="label">Kernel Status:</span>
            <span class="value secure">{{ systemStatus }}</span>
          </div>
        </div>
      </main>

      <footer class="gateway-footer">
        <p>1 World • 1 People • 1 Goal • 1 Reality!</p>
        <p class="signature">By The Architects of iopic.world</p>
      </footer>
    </div>
  </div>
</template>

<script>
export default {
  name: 'IopicGatewayPortal',
  data() {
    return {
      isOpen: false,
      realityStateCounter: '1111111111111111',
      nodeStatus: '0001 (Verified)',
      systemStatus: 'VERIFIED SECURE / 100% EQUILIBRIUM'
    }
  },
  methods: {
    togglePortal() {
      this.isOpen = !this.isOpen;
    }
  }
}
</script>

<style scoped>
.gateway-container {
  background-color: #050b14;
  color: #e0f2fe;
  font-family: 'Inter', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 2rem;
}

.mesh-sphere {
  width: 100%;
  max-width: 800px;
  background: radial-gradient(circle at center, rgba(15, 23, 42, 0.9) 0%, rgba(5, 11, 20, 0.95) 100%);
  border: 2px solid rgba(56, 189, 248, 0.4);
  border-radius: 24px;
  padding: 2.5rem;
  box-shadow: 0 0 40px rgba(56, 189, 248, 0.2), inset 0 0 30px rgba(251, 191, 36, 0.1);
  text-align: center;
  backdrop-filter: blur(15px);
}

.gateway-header h1 {
  font-size: 2.5rem;
  background: linear-gradient(135deg, #38bdf8, #fbbf24);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.25rem;
}

.subtitle {
  color: #94a3b8;
  font-size: 1rem;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 2rem;
}

.portal-core {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
}

.golden-doors {
  position: relative;
  width: 280px;
  height: 380px;
  border: 4px solid #fbbf24;
  border-radius: 140px 140px 0 0;
  background: rgba(251, 191, 36, 0.05);
  cursor: pointer;
  overflow: hidden;
  box-shadow: 0 0 30px rgba(251, 191, 36, 0.3);
  transition: all 0.5s ease;
}

.golden-doors:hover {
  box-shadow: 0 0 50px rgba(251, 191, 36, 0.6);
}

.portal-eye {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.status-binary {
  font-family: monospace;
  font-size: 0.85rem;
  color: #38bdf8;
  background: rgba(5, 11, 20, 0.8);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  border: 1px solid rgba(56, 189, 248, 0.3);
}

.action-text {
  font-size: 0.75rem;
  font-weight: bold;
  color: #fbbf24;
  letter-spacing: 1px;
}

.door {
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.2), rgba(217, 119, 6, 0.3));
  border: 1px solid #fbbf24;
  transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 3;
}

.left-door {
  left: 0;
  border-top-left-radius: 140px;
  transform-origin: left;
}

.right-door {
  right: 0;
  border-top-right-radius: 140px;
  transform-origin: right;
}

.is-open .left-door {
  transform: perspective(1000px) rotateY(-110deg);
}

.is-open .right-door {
  transform: perspective(1000px) rotateY(110deg);
}

.telemetry-panel {
  width: 100%;
  max-width: 500px;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(56, 189, 248, 0.2);
  border-radius: 12px;
  padding: 1rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.metric {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
}

.label {
  color: #94a3b8;
}

.value {
  color: #38bdf8;
  font-family: monospace;
}

.value.secure {
  color: #34d399;
}

.gateway-footer {
  margin-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 1rem;
  font-size: 0.9rem;
  color: #64748b;
}

.signature {
  margin-top: 0.25rem;
  color: #38bdf8;
  font-size: 0.8rem;
  font-weight: 500;
}
</style>
