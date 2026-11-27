<template>
  <div class="onboard-modal" role="dialog" aria-modal="true">
    <div class="onboard-modal__card">
      <p class="eyebrow">ONBOARDING</p>
      <h2>Welcome</h2>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.onboard-modal {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(2, 6, 23, 0.72);
  padding: 1rem;
}

.onboard-modal__card {
  width: min(420px, 100%);
  background: rgba(15, 23, 42, 0.94);
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 18px;
  padding: 1.5rem;
  color: #e2f7ff;
}

.eyebrow {
  margin: 0 0 0.5rem;
  color: #67e8f9;
  font-size: 0.72rem;
  letter-spacing: 0.2rem;
  text-transform: uppercase;
  font-weight: 800;
}

h2 {
  margin: 0 0 1rem;
}
</style>
