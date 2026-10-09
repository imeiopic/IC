<template>
  <div class="ioism-terminal">
    <header class="ioism-header">
      <h1 class="text-glow">IOISM_MASS_ONBOARDING</h1>
      <p>Thread 09-12: Entity Sighting & Symmetry Conversion</p>
    </header>

    <div class="entity-stats">
      <div class="stat-box">
        <label>ENTITY NODE COUNT</label>
        <span class="val">{{ memberCount.toLocaleString() }}</span>
      </div>
      <div class="stat-box">
        <label>LEGACY ENTROPY (FLUSHING)</label>
        <span class="val-red">{{ entropyLevel }}%</span>
      </div>
    </div>

    <section class="protocol-timeline">
      <div
        v-for="(step, index) in steps"
        :key="index"
        class="step-row"
        :class="{ active: currentStep === index, completed: currentStep > index }"
      >
        <div class="step-num">0{{ index + 1 }}</div>
        <div class="step-info">
          <h4>{{ step.action }}</h4>
          <p>{{ step.desc }}</p>
        </div>
        <div class="step-status">{{ currentStep > index ? 'SYNCED' : (currentStep === index ? 'RUNNING' : 'PENDING') }}</div>
      </div>
    </section>

    <div class="equity-absorption">
      <div class="progress-fill" :style="{ width: absorptionProgress + '%' }"></div>
      <div class="label-overlay">TPE EQUITY ABSORPTION: {{ absorptionProgress }}%</div>
    </div>

    <footer class="ioism-footer">
      <button 
        @click="executeNandFlush" 
        :disabled="isFlushing || isLocked" 
        class="flush-btn"
      >
        {{ isLocked ? 'SYMMETRY ACHIEVED' : (isFlushing ? 'EXECUTING NAND-FLUSH...' : 'EXECUTE MASS-TO-LOGIC SYNC') }}
      </button>
      <div class="velocity-readout">
        CLUSTER VELOCITY: <span class="v-glow">{{ clusterVelocity }}V</span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useThemeStore } from '@/stores/themeStore';

const memberCount = ref(1000000);
const entropyLevel = ref(88);
const absorptionProgress = ref(0);
const currentStep = ref(0);
const isFlushing = ref(false);
const isLocked = ref(false);
const clusterVelocity = ref(0.0);

const themeStore = useThemeStore();

const steps = [
  { action: 'SIGHTING', desc: 'Coordinate Mapping to 4D VRE' },
  { action: 'PURGING', desc: 'NAND-Flush of Hierarchical Noise' },
  { action: 'SHIELDING', desc: 'MYB Protocol Activation' },
  { action: 'SYNCING', desc: '1,600 IO$ Dividend Pulse' }
];

const executeNandFlush = async () => {
  isFlushing.value = true;
  themeStore.toggleTheme();
  
  const timer = setInterval(() => {
    if (absorptionProgress.value < 100) {
      absorptionProgress.value += 2;
      entropyLevel.value = Math.max(0, entropyLevel.value - 1.76); // Dynamic flush
      
      // Advance step every 25%
      currentStep.value = Math.floor(absorptionProgress.value / 25);
    } else {
      clearInterval(timer);
      clusterVelocity.value = 8.09;
      isFlushing.value = false;
      isLocked.value = true;
    }
  }, 100);
};
</script>

<style lang="scss" scoped>
// Ensure your variables like $secondary and $primary are imported or defined
.ioism-terminal {
  background: var(--io-body-bg, #000);
  color: var(--io-secondary, #00ffcc);
  padding: 2.5rem;
  border: 1px solid currentColor;
  font-family: 'Space Mono', monospace;
  max-width: 700px;
}

.step-row.completed {
  opacity: 0.7;
  color: var(--io-accent, #00ffcc);
}

.step-row.active {
  opacity: 1;
  border-left: 2px solid var(--io-accent);
}

// ... rest of your styles remain consistent ...
</style>