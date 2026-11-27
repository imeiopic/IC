<template>
  <div class="earthtome-shell">
    <div class="earthtome-card">
      <p class="eyebrow">EARTHTOME // SPATIAL ANCHOR</p>
      <h1>Set your grounding coordinates</h1>
      <p class="subtitle">We need your location before the world can anchor your node to this territory.</p>

      <div v-if="location" class="location-panel">
        <p class="label">Current Earth anchor</p>
        <div class="coords-grid">
          <div>
            <span class="coord-label">Lat</span>
            <strong>{{ location.lat.toFixed(6) }}</strong>
          </div>
          <div>
            <span class="coord-label">Lng</span>
            <strong>{{ location.lng.toFixed(6) }}</strong>
          </div>
        </div>
      </div>

      <div v-if="errorMessage" class="message error-message">{{ errorMessage }}</div>

      <button
        v-if="!location"
        type="button"
        class="primary-button"
        :disabled="isLoading"
        @click="requestLocation"
      >
        {{ isLoading ? 'Locating…' : 'Get my location' }}
      </button>

      <button
        v-else
        type="button"
        class="primary-button"
        @click="confirmLocation"
      >
        Continue to grounding
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const emit = defineEmits<{
  (event: 'location-ready', coords: { lat: number; lng: number }): void;
}>();

const location = ref<{ lat: number; lng: number } | null>(null);
const errorMessage = ref('');
const isLoading = ref(false);

const requestLocation = () => {
  if (!navigator.geolocation) {
    errorMessage.value = 'Geolocation is not supported in this browser.';
    return;
  }

  isLoading.value = true;
  errorMessage.value = '';

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const nextLocation = {
        lat: Number(position.coords.latitude.toFixed(6)),
        lng: Number(position.coords.longitude.toFixed(6)),
      };
      location.value = nextLocation;
      isLoading.value = false;
      emit('location-ready', nextLocation);
    },
    (error) => {
      isLoading.value = false;
      switch (error.code) {
        case error.PERMISSION_DENIED:
          errorMessage.value = 'Spatial access denied. Allow location access to anchor your node.';
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage.value = 'Location data is temporarily unavailable.';
          break;
        case error.TIMEOUT:
          errorMessage.value = 'Location request timed out. Please try again.';
          break;
        default:
          errorMessage.value = 'Unable to read your location right now.';
          break;
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    },
  );
};

const confirmLocation = () => {
  if (!location.value) {
    return;
  }

  emit('location-ready', location.value);
};
</script>

<style scoped>
.earthtome-shell {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background:
    radial-gradient(circle at top, rgba(16, 185, 129, 0.14), transparent 25%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(15, 23, 42, 1));
  color: #e2f7ff;
}

.earthtome-card {
  width: min(620px, 100%);
  background: rgba(15, 23, 42, 0.82);
  border: 1px solid rgba(34, 211, 238, 0.25);
  border-radius: 24px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(3, 7, 18, 0.45);
}

.eyebrow {
  margin: 0 0 1rem;
  font-size: 0.72rem;
  letter-spacing: 0.24rem;
  text-transform: uppercase;
  color: #8fe8ff;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 3rem);
  line-height: 1.1;
}

.subtitle {
  margin: 1rem 0 1.75rem;
  color: rgba(226, 247, 255, 0.8);
  font-size: 1rem;
}

.location-panel {
  border: 1px solid rgba(34, 211, 238, 0.2);
  background: rgba(15, 118, 110, 0.12);
  border-radius: 18px;
  padding: 1rem 1.25rem;
  margin-bottom: 1.25rem;
}

.label {
  margin: 0 0 0.75rem;
  color: #a7f3d0;
  text-transform: uppercase;
  letter-spacing: 0.12rem;
  font-size: 0.72rem;
}

.coords-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.coord-label {
  display: block;
  color: rgba(226, 247, 255, 0.7);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.12rem;
  margin-bottom: 0.35rem;
}

strong {
  font-size: 1.3rem;
}

.primary-button {
  width: 100%;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #22d3ee, #14b8a6);
  color: #04111d;
  font-weight: 700;
  padding: 0.9rem 1.25rem;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.primary-button:hover:not(:disabled) {
  transform: translateY(-1px);
}

.primary-button:disabled {
  opacity: 0.7;
  cursor: wait;
}

.message {
  margin-top: 1rem;
  border-radius: 12px;
  padding: 0.75rem 1rem;
  font-size: 0.95rem;
}

.error-message {
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #fecaca;
}
</style>
