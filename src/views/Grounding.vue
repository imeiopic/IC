<script setup lang="ts">
import { ref } from 'vue';
import EarthTome from '@/views/earthtome.vue';
import GroundPayment from '@/views/GroundPayment.vue';
import ZoomEarthToMe from '@/components/ZoomEarthToMe.vue';

const currentStep = ref<'earthtome' | 'payment'>('earthtome');
const earthAnchor = ref<{ lat: number; lng: number } | null>(null);
const showZoomSequence = ref(false);

const handleLocationReady = (coords: { lat: number; lng: number }) => {
  earthAnchor.value = coords;
  showZoomSequence.value = true;
  currentStep.value = 'payment';
};

const handleZoomComplete = () => {
  showZoomSequence.value = false;
};
</script>

<template>
  <div>
    <ZoomEarthToMe
      v-if="showZoomSequence && earthAnchor"
      :target-coords="[earthAnchor.lat, earthAnchor.lng]"
      :cluster-id="'grounding-anchor'"
      @zoom-complete="handleZoomComplete"
    />

    <EarthTome v-if="currentStep === 'earthtome'" @location-ready="handleLocationReady" />
    <GroundPayment v-else :location="earthAnchor" />
  </div>
</template>
