<template>
  <div class="app-shell">
    <header v-if="!isFullScreen" class="app-header" aria-label="Application header">
      <span class="app-header__brand">Iopic</span>
    </header>

    <main class="app-main" :class="{ 'is-full-screen': isFullScreen }">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const isFullScreen = computed(() => route.meta?.layout === 'full-screen');
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(15, 23, 42, 0.72);
}

.app-header__brand {
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.app-main {
  flex: 1;
}

.app-main.is-full-screen {
  min-height: 100vh;
}
</style>
