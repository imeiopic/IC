<template>
  <div class="ground-payment-shell">
    <div class="fee-banner" role="note">
      <span class="fee-label">Grounding fee</span>
      <strong>$10 USD</strong>
      <p>
        This is a one-time identity anchoring charge that activates your node on the Virtual Real Earth mesh.
        Choose a linked bank account to pay directly, or a grounded sponsor path if you are outside the traditional banking system.
      </p>
    </div>

    <ConnectBank
      v-if="!isNoBankMode"
      heading="CONNECT_A_BANK_FOR_GROUNDING"
      fee-label="Grounding payment"
      :amount="10"
      currency="USD"
      description="This one-time identity anchoring charge activates your node on the Virtual Real Earth mesh."
      payment-kind="grounding payment"
      action-label="USE_BANK_FOR_GROUNDING"
    />
    <NoBank v-else />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import ConnectBank from '@/views/ConnectBank.vue';
import NoBank from '@/views/NoBank.vue';

defineProps<{
  location?: { lat: number; lng: number } | null;
}>();

const route = useRoute();
const isNoBankMode = computed(() => route.query.mode === 'no-bank' || route.name === 'NoBank');
</script>

<style scoped>
.ground-payment-shell {
  min-height: 100vh;
}

.fee-banner {
  width: min(1080px, calc(100% - 2rem));
  margin: 1.5rem auto 0;
  padding: 1rem 1.25rem;
  border: 1px solid rgba(103, 232, 249, 0.28);
  border-radius: 18px;
  background: rgba(15, 118, 110, 0.12);
  color: #e0f2fe;
  box-shadow: 0 10px 30px rgba(2, 6, 23, 0.2);
}

.fee-label {
  display: inline-block;
  margin-right: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.16rem;
  font-size: 0.72rem;
  color: #a7f3d0;
}

.fee-banner strong {
  font-size: 1.25rem;
}

.fee-banner p {
  margin: 0.7rem 0 0;
  line-height: 1.6;
  color: rgba(224, 242, 254, 0.84);
}
</style>
