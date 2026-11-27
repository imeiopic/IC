<template>
  <section class="contriduter">
    <p class="eyebrow">TEAM</p>
    <h3>IO Dev Team</h3>
    <slot />
  </section>
</template>

<script setup lang="ts">
</script>

<style scoped>
.contriduter {
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.72);
  color: #e2f7ff;
  padding: 1.25rem;
}

.eyebrow {
  margin: 0 0 0.5rem;
  color: #67e8f9;
  letter-spacing: 0.14rem;
  text-transform: uppercase;
  font-size: 0.7rem;
  font-weight: 800;
}

h3 {
  margin: 0;
}
</style>
