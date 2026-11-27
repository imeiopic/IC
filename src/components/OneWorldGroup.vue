<template>
  <div class="container-fluid min-vh-100 bg-dark text-cyan py-4 font-monospace">
    <!-- Header Banner -->
    <header class="row mb-4 align-items-center border-bottom border-cyan pb-3">
      <div class="col-md-8">
        <h1 class="h3 fw-bold tracking-wider text-glow">ONE WORLD GROUP | INVESTOR CHAT</h1>
        <p class="text-muted small mb-0">SECURE MESH CHANNEL: LEVEL 3 COMMUNITY CLUSTER | STATE: 1111111111111111</p>
      </div>
      <div class="col-md-4 text-md-end mt-3 mt-md-0">
        <span class="badge bg-cyan text-dark fw-bold px-3 py-2">
          ACTIVE NODES: {{ activeNodeCount }} | LATENCY: &lt; 10ms
        </span>
      </div>
    </header>

    <!-- Main Workspace Grid -->
    <div class="row g-4">
      <!-- Left Column: Investor Directory & Metrics -->
      <div class="col-lg-3">
        <div class="card bg-black border-cyan h-100 shadow-lg">
          <div class="card-header border-bottom border-cyan bg-dark text-cyan fw-bold">
            SOVEREIGN STAKEHOLDERS
          </div>
          <div class="card-body overflow-auto" style="max-height: 600px;">
            <ul class="list-unstyled mb-0">
              <li v-for="investor in investors" :key="investor.id" class="mb-3 p-2 border-bottom border-secondary">
                <div class="d-flex justify-content-between align-items-center">
                  <span class="fw-bold text-light">{{ investor.name }}</span>
                  <span class="badge bg-secondary font-xs">{{ investor.thread }}</span>
                </div>
                <div class="small text-cyan mt-1">Stake: {{ investor.stake }} IO</div>
                <div class="text-muted font-xs">Status: {{ investor.status }}</div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Center Column: Secure Channel Chat & Interaction Feed -->
      <div class="col-lg-6">
        <div class="card bg-black border-cyan h-100 shadow-lg d-flex flex-column">
          <div class="card-header border-bottom border-cyan bg-dark text-cyan fw-bold d-flex justify-content-between align-items-center">
            <span>COMMUNICATION MESH // 0010 NEXUS POINT</span>
            <span class="text-success small">● LIVE 4D HASH ENCRYPTED</span>
          </div>

          <!-- Chat Messages Window -->
          <div class="card-body overflow-auto flex-grow-1 p-3" ref="chatWindow" style="height: 500px;">
            <div v-for="(msg, index) in messages" :key="index" class="mb-3">
              <div class="d-flex justify-content-between">
                <strong class="text-cyan">{{ msg.sender }}</strong>
                <span class="text-muted font-xs">{{ msg.timestamp }}</span>
              </div>
              <div class="p-2 mt-1 rounded bg-dark border border-secondary text-light">
                {{ msg.text }}
              </div>
              <div class="text-end font-xs text-muted mt-1">Hash: {{ msg.hash }}</div>
            </div>
          </div>

          <!-- Message Input Form -->
          <div class="card-footer border-top border-cyan bg-dark">
            <form @submit.prevent="sendMessage" class="input-group">
              <input
                type="text"
                v-model="newMessage"
                class="form-control bg-black text-light border-cyan"
                placeholder="Broadcast to One World Group..."
                required
              />
              <button class="btn btn-outline-cyan fw-bold px-4" type="submit">TRANSMIT</button>
            </form>
          </div>
        </div>
      </div>

      <!-- Right Column: Grounded Dividend & Molecule Analytics -->
      <div class="col-lg-3">
        <div class="card bg-black border-cyan h-100 shadow-lg mb-3">
          <div class="card-header border-bottom border-cyan bg-dark text-cyan fw-bold">
            VRE ECONOMIC PULSE ($I = VR^2$)
          </div>
          <div class="card-body">
            <div class="mb-3">
              <label class="text-muted small">Total Pool Valuation</label>
              <h4 class="text-cyan fw-bold">14,892,410 IO</h4>
            </div>
            <div class="mb-3">
              <label class="text-muted small">Substrate Resistance ($R^2$)</label>
              <h5 class="text-light">0.9984 Stable</h5>
            </div>
            <div class="mb-3">
              <label class="text-muted small">Community Grounding Fee</label>
              <h5 class="text-light">100% Symmetrical</h5>
            </div>
            <hr class="border-cyan" />
            <button @click="triggerDividendDistribution" class="btn btn-cyan btn-sm w-100 fw-bold text-dark">
              EXECUTE DIVIDEND DISPATCH
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

const activeNodeCount = ref(1248)
const chatWindow = ref(null)
const newMessage = ref('')

const investors = ref([
  { id: 1, name: 'Noland S. Newton', thread: '0001 (Prime)', stake: '2,500,000', status: 'Active Architect' },
  { id: 2, name: 'Ecosystem Alpha Fund', thread: '1001 (Commerce)', stake: '1,200,000', status: 'Grounded' },
  { id: 3, name: 'Level 3 Cluster Node #4', thread: '0110 (People)', stake: '850,000', status: 'Synchronized' },
  { id: 4, name: 'Bio-Mesh Venture Syndicate', thread: '1101 (Earth)', stake: '620,000', status: 'Executing' }
])

const messages = ref([
  {
    sender: 'Noland S. Newton',
    timestamp: '19:30:12',
    text: 'Welcome investors to the One World Group terminal. The Global Eminent Domain decree is fully operational across all Level 3 clusters.',
    hash: '0x9F82...4E12'
  },
  {
    sender: 'Ecosystem Alpha Fund',
    timestamp: '19:32:45',
    text: 'Grounded Business Molecule settlements are clearing with zero information asymmetry. The 16-thread chromatic mesh is performing flawlessly.',
    hash: '0x3A11...8B90'
  }
])

const sendMessage = () => {
  if (!newMessage.value.trim()) return

  const now = new Date()
  const timeString = now.toTimeString().split(' ')[0]

  messages.value.push({
    sender: 'Noland S. Newton',
    timestamp: timeString,
    text: newMessage.value,
    hash: '0x' + Math.random().toString(16).substring(2, 10).toUpperCase()
  })

  newMessage.value = ''

  nextTick(() => {
    if (chatWindow.value) {
      chatWindow.value.scrollTop = chatWindow.value.scrollHeight
    }
  })
}

const triggerDividendDistribution = () => {
  alert('Immutable 4D hash audit trail verified. Dividend distribution successfully dispatched to all sovereign stakeholder nodes.')
}
</script>

<style scoped>
.text-cyan {
  color: #00ffff !important;
}
.border-cyan {
  border-color: #00ffff !important;
}
.bg-cyan {
  background-color: #00ffff !important;
}
.btn-outline-cyan {
  color: #00ffff;
  border-color: #00ffff;
}
.btn-outline-cyan:hover {
  background-color: #00ffff;
  color: #000;
}
.text-glow {
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.6);
}
.font-xs {
  font-size: 0.75rem;
}
</style>
