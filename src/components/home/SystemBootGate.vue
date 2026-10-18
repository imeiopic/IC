<template>
  <div class="system-boot-gateway">
    <div v-if="!user" class="unauthenticated-flow">
      <p class="extra-tiny text-zinc-400 mb-3">Sovereign Mesh requires balanced alignment.</p>
      <CButton color="info" class="w-100 mb-3" @click="router.push('/onboarding')">EXECUTE_INITIALIZATION</CButton>
    </div>
    
    <div v-else class="authenticated-flow">
      <p class="extra-tiny text-success italic mb-2">Node Status: GROUNDED</p>
      <CButton color="info" class="w-100 mb-3" @click="router.push('/ime')">ENTER_IME_CONTROL</CButton>
      <div class="face-login-card mb-4">
        <FaceEntry @login-success="router.push('/ime')" @login-failure="(message) => loginFailure = message" />
        <p v-if="loginFailure" class="extra-tiny text-warning mt-2">{{ loginFailure }}</p>
      </div>
      <StakingTerminal />
      <EntityGrid @request-bond="$emit('request-bond', $event)" />
      <BankLinkingSection />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { CButton } from '@coreui/vue';
import StakingTerminal from './StakingTerminal.vue';
import EntityGrid from './EntityGrid.vue';
import BankLinkingSection from './BankLinkingSection.vue';
import FaceEntry from '../FaceEntry.vue';
import { ref } from 'vue';

defineProps<{ user: any }>();
defineEmits(['request-bond']);
const router = useRouter();
const loginFailure = ref('');
</script>

<style scoped>
.face-login-card {
  border: 1px solid rgba(0, 229, 255, 0.2);
  border-radius: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
}
</style>