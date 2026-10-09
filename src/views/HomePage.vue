<template>
  <div class="home-container">
    <CContainer fluid class="home-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center font-mono position-relative">
      
      <div class="grid-background position-absolute inset-0"></div>

      <TelemetryLayer v-if="!showWelcomeShield && isEngineReady" />

      <main class="anchor-core text-center position-relative z-1 pt-5">
        <div class="logo-pulse mb-5">
          <img src="/images/iologo.png" alt="IOPIC" class="main-logo shadow-glow" />
        </div>
        <h1 class="text-glow text-info italic font-black display-3 tracking-widest mb-2">IOPIC</h1>
        <p class="text-white small tracking-widest uppercase mb-5 opacity-75">
          The Day The Noise Stopped
        </p>
      </main>

      <section class="action-terminal p-4 border border-zinc-800 bg-zinc-950 rounded shadow-info mx-auto mb-5">
        <SystemBootGate 
          :user="user" 
          @request-bond="handleBondRequest" 
        />
      </section>

      <Navbar
        :user="user"
        :role="user?.role ?? null"
        :shield-active="showWelcomeShield"
      />

      <WelcomeShield v-if="showWelcomeShield" @initialized="handleShieldInit" />
      
      <BondingModal 
        v-model:visible="showBondModal" 
        :suid="peerSuidToBond" 
        @confirm="executeBondInjection" 
      />

      <footer class="position-absolute bottom-0 w-100 p-4 text-center">
        <div class="d-flex justify-content-center gap-5 tiny text-zinc-600 font-mono italic">
          <span>FREQ: {{ resonanceManager.resonanceIndex.value.toFixed(2) }}Hz</span>
          <span>BUS: {{ isEngineReady ? '16_THREADS_ACTIVE' : 'STANDBY' }}</span>
          <span>STATUS: {{ showWelcomeShield ? 'SHIELD_UP' : 'MESH_LIVE' }}</span>
        </div>
      </footer>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAuth } from '@/composables/useAuth';
import { resonanceManager } from '@/services/ResonanceManager';
import { Registry } from '@/mesh/registry';
import { Ledger } from '@/mesh/ledger';
import { CContainer } from '@coreui/vue';

// Components
import Navbar from '@/components/layout/AppNavbar.vue';
import TelemetryLayer from '@/components/home/TelemetryLayer.vue';
import SystemBootGate from '@/components/home/SystemBootGate.vue';
import WelcomeShield from '@/components/home/WelcomeShield.vue';
import BondingModal from '@/components/home/BondingModal.vue';

const { user } = useAuth();
const showWelcomeShield = ref(true);
const showBondModal = ref(false);
const isEngineReady = ref(false);
const peerSuidToBond = ref('');

// Logic to handle async boot sequence
const handleShieldInit = () => {
  showWelcomeShield.value = false;
  isEngineReady.value = true;
};

const handleBondRequest = (suid: string) => {
  peerSuidToBond.value = suid;
  showBondModal.value = true;
};

const executeBondInjection = async () => {
  if (!user.value) return;
  try {
    // Atomic Registry Update
    await Registry.groundNode(peerSuidToBond.value, { 
      status: 'pending_verification' 
    });
    
    // Ledger Audit Trail
    await Ledger.logEvent(user.value.uid, {
      type: 'GROUNDING',
      payload: { target: peerSuidToBond.value }
    });
    
    showBondModal.value = false;
  } catch (err) {
    console.error('BOND_INJECTION_FAILURE:', err);
  }
};
</script>

<style scoped>
.grid-background {
  background-size: 40px 40px;
  background-image: radial-gradient(circle, rgba(0, 229, 255, 0.05) 1px, transparent 1px);
}
</style>