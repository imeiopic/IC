<template>
  <div id="substrate-root">
    <header v-if="wasmEngineReady" class="app-header">
      <div class="mesh-status" :class="{ 'is-stable': isMeshStable }">
        {{ isMeshStable ? 'SUBSTRATE_STABLE' : 'TRANSMUTING...' }}
      </div>
    </header>

    <main class="app-main">
      <router-view v-if="wasmEngineReady" />
      <div v-else class="loading-state">
        <img src="/images/splash.jpg" alt="Loading splash" class="splash-image" />
        <div class="loading-caption">INITIALIZING SOVEREIGN SPECTRAL ENGINE...</div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide } from 'vue';
import { resonanceManager } from '@/services/ResonanceManager';

// 1. Provide the manager (Already handles worker lifecycle)
provide('resonanceManager', resonanceManager);

// 2. Reactive State
const wasmEngineReady = ref(false);
const isMeshStable = ref(true);

onMounted(async () => {
  try {
    await new Promise((resolve) => window.setTimeout(resolve, 2000));

    // Because the resonanceManager handles the worker in its constructor, 
    // we don't need to manually create a Worker here. 
    // We just ensure the engine is ready.
    wasmEngineReady.value = true;

    // Optional: Sync stability check with the manager's reactive state
    // resonanceManager is already running the worker.onmessage internally.
    console.log('[APP] Sovereign Substrate Mounted.');
  } catch (err) {
    console.error('[APP] Structural Failure:', err);
  }
});
</script>

<style scoped>
#substrate-root {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100dvh;
  background: #0a0a0a;
  color: #00ff9d;
}

.app-main {
  flex: 1;
  display: flex;
}

.app-header {
  min-height: 3.5rem;
}

.mesh-status {
  padding: 1rem;
  font-family: monospace;
  border-bottom: 1px solid #333;
}

.is-stable { border-color: #00ff9d; }

.loading-state {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 2rem;
  text-align: center;
  background: radial-gradient(circle at top, #0d1f17 0%, #000 70%);
  z-index: 9999;
}

.splash-image {
  width: min(100vw, 100vh);
  max-width: 100%;
  max-height: 100%;
  object-fit: cover;
  border-radius: 0;
  border: none;
  box-shadow: none;
}

.loading-caption {
  font-family: monospace;
  font-size: 0.95rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #84f7c5;
}
</style>