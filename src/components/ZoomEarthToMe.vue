<script setup lang="ts">
import { ref, onMounted, onUnmounted, shallowRef, computed } from 'vue';
// @ts-ignore - resolved through Vite at runtime
import { useSettingStore } from '../composables/useSettingStore';
// @ts-ignore - resolved through Vite at runtime
import { type GeoCoord } from '../types/mesh';
// @ts-ignore - resolved through Vite at runtime
import { ensureGoogleMapsLoaded } from '../utils/googleMaps';
import { resolveZoomTarget } from '../utils/zoomEarthToMe';

/**
 * COMPONENT CONTRACT:
 * Strictly adheres to the GeoCoord interface for spatial mesh telemetry.
 */
const props = defineProps<GeoCoord & { targetCoords?: [number, number] | null; clusterId?: string }>();
const emit = defineEmits<{ 'zoom-complete': [] }>();

const settings = useSettingStore();
const mapRef = ref<HTMLElement | null>(null);
const active = ref(true);
const errorMessage = ref<string | null>(null);

// Audio Context: shallowRef prevents reactivity overhead on the audio engine.
const audioCtx = shallowRef<AudioContext | null>(null);
let timerIds: number[] = [];
let isDestroyed = false;

const target = computed(() => resolveZoomTarget(props));

/**
 * AUDIO ENGINE:
 * Play sound at specified frequency. Initialized lazily upon first interaction.
 */
const playSound = (freq: number) => {
  if (settings.isMuted || isDestroyed) return;

  const AudioContextCtor = window.AudioContext || (window as Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  if (!audioCtx.value) {
    audioCtx.value = new AudioContextCtor();
  }

  const osc = audioCtx.value.createOscillator();
  const gain = audioCtx.value.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, audioCtx.value.currentTime);
  gain.gain.setValueAtTime(settings.effectiveVolume * 0.2, audioCtx.value.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.value.currentTime + 0.5);

  osc.connect(gain);
  gain.connect(audioCtx.value.destination);
  osc.start();
  osc.stop(audioCtx.value.currentTime + 0.5);
};

/**
 * SEQUENCE ENGINE:
 * Orchestrates visual and spatial telemetry updates.
 * Thread-safe: includes bounds checking for coordinate input.
 */
const cleanupTimers = () => {
  timerIds.forEach(clearTimeout);
  timerIds = [];
};

const finishSequence = () => {
  if (isDestroyed) return;
  cleanupTimers();
  active.value = false;
  emit('zoom-complete');
};

const runSequence = async () => {
  try {
    if (!mapRef.value) {
      throw new Error('MAP_CONTAINER_UNAVAILABLE');
    }

    await ensureGoogleMapsLoaded();
    const mapInstance = new window.google.maps.Map(mapRef.value, {
      center: { lat: 0, lng: 0 },
      zoom: 2,
      disableDefaultUI: true,
      mapTypeId: window.google.maps.MapTypeId.SATELLITE,
      styles: [{ featureType: 'all', elementType: 'labels', stylers: [{ visibility: 'off' }] }],
    });

    const targetPosition = { lat: target.value.lat, lng: target.value.lng };
    new window.google.maps.Marker({
      position: targetPosition,
      map: mapInstance,
      title: target.value.nodeId,
      animation: window.google.maps.Animation.DROP,
    });
    const targetRadius = new window.google.maps.Circle({
      center: targetPosition,
      map: mapInstance,
      radius: 5000000,
      strokeColor: '#67e8f9',
      strokeOpacity: 0.75,
      strokeWeight: 1,
      fillColor: '#22d3ee',
      fillOpacity: 0.08,
    });
    new window.google.maps.Polyline({
      path: [{ lat: 0, lng: 0 }, targetPosition],
      geodesic: true,
      strokeColor: '#67e8f9',
      strokeOpacity: 0.5,
      strokeWeight: 1,
      map: mapInstance,
    });

    const steps = [
      { zoom: 3, radius: 5000000, delay: 1000, freq: 40 },
      { zoom: 6, radius: 800000, delay: 1500, freq: 80 },
      { zoom: 10, radius: 90000, delay: 1000, freq: 120 },
      { zoom: 15, radius: 1800, delay: 1200, freq: 200 },
      { zoom: 18, radius: 120, delay: 1000, freq: 300 },
    ];

    for (const step of steps) {
      if (isDestroyed) return;
      await new Promise<void>((resolve) => {
        const timeoutId = window.setTimeout(() => resolve(), step.delay);
        timerIds.push(timeoutId);
      });
      playSound(step.freq);
      mapInstance.setZoom(step.zoom);
      targetRadius.setRadius(step.radius);

      if (Math.abs(target.value.lat) <= 90 && Math.abs(target.value.lng) <= 180) {
        mapInstance.panTo({ lat: target.value.lat, lng: target.value.lng });
      }
    }

    if (!isDestroyed) {
      timerIds.push(window.setTimeout(() => finishSequence(), 500));
    }
  } catch (err) {
    if (isDestroyed) return;
    errorMessage.value = 'MAP_INITIALIZATION_FAILURE';
    console.error('[ZoomEarthToMe] Sequence failed:', err);
    timerIds.push(window.setTimeout(() => finishSequence(), 800));
  }
};

onMounted(() => {
  void runSequence();
});

onUnmounted(() => {
  isDestroyed = true;
  cleanupTimers();
  void audioCtx.value?.close();
});
</script>

<template>
  <div v-if="active" class="zoom-overlay">
    <div class="viewport-shell">
      <div class="orbital-halo"></div>
      <div class="scan-ring"></div>
      <div class="grid-overlay"></div>
      <div ref="mapRef" class="map-surface"></div>
      <div class="center-pulse"></div>
      <div class="map-caption">{{ target.nodeId }}</div>
      <div v-if="errorMessage" class="map-error">{{ errorMessage }}</div>
    </div>
  </div>
</template>

<style scoped>
.zoom-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background:
    radial-gradient(circle at 50% 50%, rgba(34, 211, 238, 0.18), transparent 30%),
    linear-gradient(135deg, #020617 0%, #000000 40%, #020617 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}
.viewport-shell {
  position: relative;
  width: min(92vw, 720px);
  aspect-ratio: 1;
  border: 1px solid rgba(34, 211, 238, 0.35);
  border-radius: 2rem;
  overflow: hidden;
  box-shadow: 0 0 60px rgba(34, 211, 238, 0.18);
  background: radial-gradient(circle at center, rgba(2, 8, 23, 0.96), rgba(0, 0, 0, 0.98));
}
.map-surface {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.95;
}
.orbital-halo,
.scan-ring,
.grid-overlay,
.center-pulse {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.orbital-halo {
  background: radial-gradient(circle, rgba(34, 211, 238, 0.18) 0%, transparent 60%);
  animation: drift 6s ease-in-out infinite alternate;
}
.scan-ring {
  inset: 8%;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
  animation: pulseRing 3s ease-out infinite;
}
.grid-overlay {
  background-image: linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
  background-size: 28px 28px;
  mix-blend-mode: screen;
  opacity: 0.25;
}
.center-pulse {
  inset: 40%;
  border: 1px solid rgba(34, 211, 238, 0.6);
  border-radius: 50%;
  box-shadow: 0 0 30px rgba(34, 211, 238, 0.35);
  animation: pulseCenter 2s ease-in-out infinite;
}
.map-caption,
.map-error {
  position: absolute;
  padding: 0.35rem 0.7rem;
  border: 1px solid rgba(34, 211, 238, 0.35);
  border-radius: 999px;
  font-size: 0.7rem;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #7dd3fc;
  background: rgba(2, 8, 23, 0.7);
}
.map-caption {
  top: 1rem;
  right: 1rem;
}
.map-error {
  left: 1rem;
  bottom: 1rem;
  color: #fcd34d;
  border-color: rgba(252, 211, 77, 0.45);
}
@keyframes drift {
  from { transform: scale(0.96) rotate(0deg); }
  to { transform: scale(1.03) rotate(2deg); }
}
@keyframes pulseRing {
  0% { transform: scale(0.96); opacity: 0.4; }
  50% { transform: scale(1.02); opacity: 0.8; }
  100% { transform: scale(1.08); opacity: 0.2; }
}
@keyframes pulseCenter {
  0% { transform: scale(0.9); opacity: 0.5; }
  50% { transform: scale(1); opacity: 0.9; }
  100% { transform: scale(1.08); opacity: 0.2; }
}
</style>