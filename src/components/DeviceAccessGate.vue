<template>
  <div class="device-access-shell">
    <div class="device-access-card">
      <h1>{{ title }}</h1>
      <p>{{ description }}</p>
      <p v-if="redirectTarget" class="redirect-label">Blocked destination: {{ redirectTarget }}</p>
      <div class="actions">
        <router-link to="/" class="action-btn secondary">Return Home</router-link>
        <router-link to="/login" class="action-btn primary">Open Login</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const status = computed(() => String(route.query.status || 'pending'));
const redirectTarget = computed(() => String(route.query.redirect || ''));

const title = computed(() => {
  if (status.value === 'revoked') {
    return 'DEVICE_ACCESS_REVOKED';
  }

  return 'DEVICE_APPROVAL_REQUIRED';
});

const description = computed(() => {
  if (status.value === 'revoked') {
    return 'This device was revoked for the current account. Sign in from a trusted device or restore access through account recovery.';
  }

  return 'This device is pending approval. Approve it from a trusted device before entering protected areas.';
});
</script>

<style scoped>
.device-access-shell {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: radial-gradient(circle at top, rgba(125, 211, 252, 0.16), transparent 45%), #030712;
}

.device-access-card {
  width: min(100%, 640px);
  padding: 2rem;
  border-radius: 16px;
  border: 1px solid rgba(125, 211, 252, 0.25);
  background: rgba(15, 23, 42, 0.92);
  color: #e2e8f0;
}

.device-access-card h1 {
  margin: 0 0 1rem;
  color: #7dd3fc;
  letter-spacing: 0.08em;
}

.redirect-label {
  color: #facc15;
  font-size: 0.95rem;
}

.actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-top: 1.5rem;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.85rem 1.25rem;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 700;
}

.action-btn.primary {
  background: #0ea5e9;
  color: #03111d;
}

.action-btn.secondary {
  border: 1px solid rgba(148, 163, 184, 0.5);
  color: #e2e8f0;
}
</style>