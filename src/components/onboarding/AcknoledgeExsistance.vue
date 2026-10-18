<template>
  <div class="acknowledge-view min-vh-100 d-flex align-items-center justify-content-center bg-black">
    <div class="modal-content bg-black border border-info text-white p-4 shadow-info" style="max-width: 480px">
      
      <h4 class="text-center italic font-black uppercase mb-4 text-info">
        Identity_Verification
      </h4>

      <div v-if="meshStore.onboardingStep !== 'GROUNDED'" class="sighting-pending text-center py-4">
        <i class="bi bi-person-bounding-box text-zinc-600 display-1 mb-3"></i>
        <p class="font-mono small text-zinc-400">
          Biometric sighting required.<br>Initiate handshake to ground identity node.
        </p>
        <button class="btn btn-outline-info w-100 py-3 mt-3 font-mono" @click="meshStore.startSighting">
          INITIALIZE_SIGHTING
        </button>
      </div>

      <div v-else class="sighting-success text-center">
        <div class="ack-graphic-container mb-4 position-relative border border-zinc-700">
          <img 
            :src="acknowledgementImageUrl" 
            alt="Handshake Grounding Confirmed" 
            class="img-fluid grounding-image grayscale"
          />
          <div class="scan-line"></div>
        </div>

        <p class="font-mono small text-green-400 mb-3 uppercase">
          [Handshake Accepted // existence_confirmed]
        </p>
        <button class="btn btn-info w-100 py-3 font-black mt-2" @click="proceedToMesh">
          ENTER_MESH
        </button>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { useMeshStore } from '../../stores/meshStore';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';

const meshStore = useMeshStore();
const router = useRouter();

// Reference to the generated visual
const acknowledgementImageUrl = ref('/images/acknoledge.jpg');

onMounted(() => {
  // Ensure the store is synchronized
  meshStore.initializeOnboarding();
});

const proceedToMesh = () => {
  // Navigate to main application
  router.push('/dashboard');
};
</script>

<style scoped>
.acknowledge-view {
  background: radial-gradient(circle at center, #050505 0%, #000 100%);
  position: fixed;
  inset: 0;
  z-index: 1000; /* Above other content */
}
.modal-content {
  border-radius: 4px;
}
.shadow-info {
  box-shadow: 0 0 30px rgba(0, 229, 255, 0.15);
}
.ack-graphic-container {
  overflow: hidden;
  border-radius: 4px;
}
.grounding-image {
  filter: grayscale(100%) contrast(110%) brightness(95%);
  transition: filter 0.3s ease;
}
.grounding-image:hover {
  filter: grayscale(0%) contrast(100%) brightness(100%);
}
.scan-line {
  position: absolute;
  width: 100%;
  height: 2px;
  background: #00e5ff;
  top: 0;
  animation: scan 4s linear infinite;
  box-shadow: 0 0 15px #00e5ff;
  opacity: 0.6;
}
@keyframes scan {
  from { top: 0%; }
  to { top: 100%; }
}
.font-mono { font-family: 'Space Mono', monospace; }
.font-black { font-weight: 900; }
.italic { font-style: italic; }
.small { font-size: 0.8rem; }
.text-zinc-600 { color: #52525b; }
.text-zinc-400 { color: #a1a1aa; }
.text-green-400 { color: #4ade80; }
</style>