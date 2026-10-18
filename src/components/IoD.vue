<template>
  <div class="iod-callback-shell">
    <div class="iod-card">
      <p class="eyebrow">IO-D PAYMENT CALLBACK</p>
      <h1>{{ title }}</h1>
      <p class="status-line">{{ state.message }}</p>
      <p v-if="state.sessionId" class="session-id">SESSION: {{ state.sessionId }}</p>
      <router-link v-if="state.status === 'success'" class="action-link" to="/entity">
        RETURN_TO_ENTITY
      </router-link>
      <router-link v-else class="action-link" to="/">
        RETURN_HOME
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { getIoDCallbackState } from '../utils/iodCallback';

const route = useRoute();
const state = computed(() => getIoDCallbackState(route.query));

const title = computed(() => {
  switch (state.value.status) {
    case 'success':
      return 'PAYMENT_CONFIRMED';
    case 'cancel':
      return 'PAYMENT_CANCELLED';
    default:
      return 'PAYMENT_STATUS_PENDING';
  }
});
</script>

<style scoped>
.iod-callback-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem;
  background: radial-gradient(circle at top, rgba(16, 185, 129, 0.2), transparent 45%), #020617;
  color: #dcfce7;
}

.iod-card {
  width: min(100%, 560px);
  border: 1px solid rgba(16, 185, 129, 0.35);
  border-radius: 1rem;
  padding: 2rem;
  background: rgba(2, 6, 23, 0.9);
  box-shadow: 0 0 0 1px rgba(255,255,255,0.05) inset;
}

.eyebrow {
  margin: 0 0 0.5rem;
  font-size: 0.75rem;
  letter-spacing: 0.3em;
  color: #86efac;
}

h1 {
  margin: 0 0 0.75rem;
  font-size: 1.5rem;
  text-transform: uppercase;
  font-weight: 800;
}

.status-line {
  margin: 0 0 0.5rem;
  color: #bbf7d0;
}

.session-id {
  margin: 0 0 1rem;
  font-size: 0.85rem;
  color: #4ade80;
  word-break: break-all;
}

.action-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.7rem 1rem;
  border-radius: 999px;
  background: #16a34a;
  color: white;
  text-decoration: none;
  font-weight: 700;
  letter-spacing: 0.08em;
}
</style>
