<template>
  <div class="ioism-terminal p-6 bg-black text-white border border-neutral-800 font-mono max-w-3xl mx-auto relative shadow-[0_0_25px_rgba(0,0,0,0.9)]">
    <header class="flex justify-between items-start border-b border-neutral-900 pb-4 mb-6">
      <div>
        <span class="text-[10px] text-amber-500 block tracking-widest font-bold">STATE // SOVEREIGN_ENTITY</span>
        <h2 class="text-lg font-black tracking-tighter text-white">IOist.VUE</h2>
      </div>
      <div class="text-right">
        <span class="text-[10px] text-neutral-500 block">PARADIGM</span>
        <span class="text-xs font-bold text-blue-400">VERTICALLY_GROUNDED_VRE</span>
      </div>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="space-y-4 md:col-span-1">
        <div class="p-3 bg-neutral-950 border border-neutral-900 rounded">
          <span class="text-[9px] text-neutral-500 block uppercase">Entity Signature</span>
          <div class="text-xs font-bold text-emerald-400 tracking-tight truncate">{{ props.entitySUID }}</div>
          <span class="text-[9px] text-neutral-600 block mt-1">STATUS: LOCKED_TO_FABRIC</span>
        </div>

        <div class="p-3 bg-neutral-950 border border-neutral-900 rounded space-y-3">    
          <span class="text-[9px] text-neutral-500 block uppercase">Relativity Equilibrium ($I = VR^2$)</span>
          <div class="space-y-1">
            <div class="flex justify-between text-[11px]">
              <span class="text-neutral-400">Spatial Anchor ($R^2$):</span>
              <span class="text-white font-bold">{{ props.spatialAnchor }}°</span>
            </div>
            <div class="flex justify-between text-[11px]">
              <span class="text-neutral-400">Velocity Vector ($I$):</span>
              <span class="text-white font-bold">{{ velocityVector.toFixed(2) }} IO/s</span>
            </div>
          </div>
          <div class="border-t border-neutral-900 pt-2 flex justify-between items-center">
            <span class="text-[10px] text-amber-500 font-bold">EQUITY_INDEX:</span>
            <span class="text-xs font-black text-white bg-amber-950/40 px-2 py-0.5 border border-amber-900/50">
              {{ equityIndex }}
            </span>
          </div>
        </div>
      </div>

      <div class="md:col-span-2 space-y-4">
        <div class="p-4 bg-neutral-950 border border-neutral-900 rounded">
          <div class="flex justify-between items-center mb-3">
            <span class="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">16-Thread Fabric Status</span>
            <span :class="['text-[10px] animate-pulse', allThreadsActive ? 'text-emerald-400' : 'text-amber-500']">
              ● {{ allThreadsActive ? 'ALL_THREADS_ACTIVE' : 'ASYMMETRY_DETECTED' }}
            </span>
          </div>

          <div class="grid grid-cols-4 gap-2">
            <div
              v-for="(_, index) in threadFabric"
              :key="index"
              :class="['p-2 border text-center transition-all duration-300', threadFabric[index] ? 'bg-emerald-950/20 border-emerald-800 text-emerald-400' : 'bg-neutral-950 border-neutral-900 text-neutral-700']"
            >
              <div class="text-[8px] text-neutral-500">TH_{{ index.toString(16).toUpperCase() }}</div>
              <div class="text-xs font-bold">{{ threadFabric[index] ? '1' : '0' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <footer class="mt-6 border-t border-neutral-900 pt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
      <button 
        v-if="!allThreadsActive" 
        @click="forceResync"
        class="w-full sm:w-auto bg-amber-900/20 text-amber-500 border border-amber-900/50 px-4 py-3 text-[10px] tracking-widest hover:bg-amber-900 hover:text-white transition-colors duration-150"
      >
        FORCE_GLOBAL_RESYNC
      </button>
      <div class="text-left font-sans text-xs text-neutral-500 max-w-md leading-tight">
        Operating in <span class="text-white font-mono">T.I.M.E.</span> — The active 4th dimension where reality converges.
      </div>
      <button @click="assertPlanetaryVelocity" class="w-full sm:w-auto bg-white text-black font-bold px-6 py-3 text-xs tracking-widest hover:bg-amber-500 transition-colors duration-150">
        ASSERT_PLANETARY_VELOCITY
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
// @ts-ignore - resolved through Vite at runtime
import { useMeshStore } from '../stores/meshStore';

const props = defineProps<{ entitySUID: string; spatialAnchor: number }>();

const meshStore = useMeshStore();
const { velocity: velocityVector, fabric: threadFabric } = storeToRefs(meshStore);
let latencyInterval: ReturnType<typeof setInterval>;

watch(
  () => props.entitySUID,
  (entitySUID) => {
    if (entitySUID) {
      meshStore.setEntity(entitySUID);
    }
  },
  { immediate: true }
);

const equityIndex = computed(() => (velocityVector.value * Math.pow(props.spatialAnchor, 2)).toFixed(2));
const allThreadsActive = computed(() => threadFabric.value.every(t => t));

const assertPlanetaryVelocity = () => {
  meshStore.assertVelocity();
};

const forceResync = () => {
  meshStore.resetFabric();
  console.log('[IOist] GLOBAL_RESYNC_EXECUTED: Fabric stabilized.');
};

const simulateLatencySpikes = () => {
  latencyInterval = setInterval(() => {
    const target = Math.floor(Math.random() * 16);
    const nextFabric = [...threadFabric.value];
    nextFabric[target] = false;
    meshStore.syncMesh(nextFabric);

    setTimeout(() => {
      const restoredFabric = [...threadFabric.value];
      restoredFabric[target] = true;
      meshStore.syncMesh(restoredFabric);
    }, Math.random() * 2000 + 500);
  }, 6000);
};

onMounted(simulateLatencySpikes);
onUnmounted(() => {
  if (latencyInterval) clearInterval(latencyInterval);
  meshStore.disposeTelemetryListener();
});
</script>