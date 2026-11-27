<template>
  <div class="google-doc-viewer">
    <p class="eyebrow">DOCUMENT</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.google-doc-viewer {
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.72);
  color: #e2f7ff;
  padding: 1rem;
}

.eyebrow {
  margin: 0 0 0.5rem;
  color: #67e8f9;
  letter-spacing: 0.14rem;
  text-transform: uppercase;
  font-size: 0.68rem;
  font-weight: 800;
}
</style>
