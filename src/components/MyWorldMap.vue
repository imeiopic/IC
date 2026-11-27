<template>
  <div class="my-world-map-card">
    <div class="my-world-map-header">
      <div>
        <div class="my-world-map-kicker">IOPIC WORLD / GLOBAL NODE MAP</div>
        <h2 class="my-world-map-title">City and municipality grounding</h2>
      </div>
      <div class="my-world-map-status" :class="{ ready: isMapReady }">
        {{ isMapReady ? 'Signals live' : 'API standby' }}
      </div>
    </div>

    <div ref="mapRef" class="my-world-map-canvas" aria-label="Google map showing IOPIC world cities and municipalities"></div>

    <div class="my-world-map-pills" v-if="locations.length">
      <button
        v-for="location in locations"
        :key="location.id"
        type="button"
        class="map-pill"
        :class="{ active: activeLocationId === location.id }"
        @click="focusLocation(location)"
      >
        {{ location.name }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ensureGoogleMapsLoaded } from '../utils/googleMaps';

type MapLocation = {
  id: string;
  name: string;
  type: 'City' | 'Municipality';
  region: string;
  lat: number;
  lng: number;
};

const mapRef = ref<HTMLElement | null>(null);
const isMapReady = ref(false);
const activeLocationId = ref('cleveland');

const locations: MapLocation[] = [
  { id: 'cleveland', name: 'Cleveland', type: 'City', region: 'United States', lat: 41.4993, lng: -81.6944 },
  { id: 'new-york', name: 'New York City', type: 'City', region: 'United States', lat: 40.7128, lng: -74.006 },
  { id: 'london', name: 'London', type: 'City', region: 'United Kingdom', lat: 51.5072, lng: -0.1276 },
  { id: 'paris', name: 'Paris', type: 'City', region: 'France', lat: 48.8566, lng: 2.3522 },
  { id: 'cairo', name: 'Cairo', type: 'City', region: 'Egypt', lat: 30.0444, lng: 31.2357 },
  { id: 'lagos', name: 'Lagos', type: 'City', region: 'Nigeria', lat: 6.5244, lng: 3.3792 },
  { id: 'johannesburg', name: 'Johannesburg', type: 'City', region: 'South Africa', lat: -26.2041, lng: 28.0473 },
  { id: 'dubai', name: 'Dubai', type: 'Municipality', region: 'United Arab Emirates', lat: 25.2048, lng: 55.2708 },
  { id: 'tokyo', name: 'Tokyo', type: 'City', region: 'Japan', lat: 35.6762, lng: 139.6503 },
  { id: 'sydney', name: 'Sydney', type: 'City', region: 'Australia', lat: -33.8688, lng: 151.2093 },
  { id: 'rio', name: 'Rio de Janeiro', type: 'City', region: 'Brazil', lat: -22.9068, lng: -43.1729 },
  { id: 'santiago', name: 'Santiago', type: 'Municipality', region: 'Chile', lat: -33.4489, lng: -70.6693 },
];

let mapInstance: any = null;
let infoWindow: any = null;
let markers: any[] = [];

const formatCoordinate = (value: number) => value.toFixed(3);

const buildLabel = (location: MapLocation) => `${location.name} - ${formatCoordinate(location.lat)}, ${formatCoordinate(location.lng)}`;

const focusLocation = (location: MapLocation) => {
  activeLocationId.value = location.id;
  if (!mapInstance) return;

  mapInstance.panTo({ lat: location.lat, lng: location.lng });
  mapInstance.setZoom(5);

  const selectedMarker = markers.find((marker) => marker?.title === location.name);
  if (selectedMarker && infoWindow) {
    const content = `
      <div style="color:#04131d; line-height:1.4; font-family: monospace; min-width: 150px;">
        <strong>${location.name}</strong><br />
        <span>${location.type}</span><br />
        <span>${location.region}</span><br />
        <span>${location.lat.toFixed(3)}, ${location.lng.toFixed(3)}</span>
      </div>
    `;
    infoWindow.setContent(content);
    infoWindow.open({
      anchor: selectedMarker,
      map: mapInstance,
      shouldFocus: false,
    });
  }
};

const initializeMap = async () => {
  if (!mapRef.value) return;

  const mapsReady = await ensureGoogleMapsLoaded(['places']);
  if (!mapsReady || !(window as any).google?.maps?.Map || !mapRef.value) {
    isMapReady.value = false;
    return;
  }

  mapInstance = new (window as any).google.maps.Map(mapRef.value, {
    center: { lat: 20, lng: 0 },
    zoom: 2,
    disableDefaultUI: true,
    gestureHandling: 'greedy',
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControl: true,
    styles: [
      { elementType: 'geometry', stylers: [{ color: '#061521' }] },
      { elementType: 'labels.text.fill', stylers: [{ color: '#dfeefe' }] },
      { elementType: 'labels.text.stroke', stylers: [{ color: '#081b26' }] },
      { featureType: 'water', stylers: [{ color: '#0b3a57' }] },
      { featureType: 'landscape', stylers: [{ color: '#082533' }] },
      { featureType: 'road', stylers: [{ visibility: 'off' }] },
      { featureType: 'poi', stylers: [{ visibility: 'off' }] },
      { featureType: 'administrative', stylers: [{ visibility: 'off' }] },
    ],
  });

  infoWindow = new (window as any).google.maps.InfoWindow();

  markers = locations.map((location) => {
    const marker = new (window as any).google.maps.Marker({
      position: { lat: location.lat, lng: location.lng },
      map: mapInstance,
      title: location.name,
      label: {
        text: buildLabel(location),
        color: '#e0f2fe',
        fontSize: '11px',
        fontWeight: '700',
        className: 'my-world-map-marker-label',
      },
      icon: {
        path: (window as any).google.maps.SymbolPath.CIRCLE,
        scale: 5,
        fillColor: '#67e8f9',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
      },
    });

    marker.addListener('click', () => focusLocation(location));
    return marker;
  });

  isMapReady.value = true;
  focusLocation(locations[0]);
};

onMounted(() => {
  void initializeMap();
});
</script>

<style scoped>
.my-world-map-card {
  width: min(100%, 980px);
  margin: 0 auto 2rem;
  padding: 1.2rem 1.2rem 1rem;
  border: 1px solid rgba(103, 232, 249, 0.26);
  border-radius: 1.2rem;
  background: rgba(2, 6, 23, 0.72);
  box-shadow: 0 0 28px rgba(103, 232, 249, 0.08);
}

.my-world-map-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.my-world-map-kicker {
  color: #67e8f9;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-size: 0.62rem;
  font-weight: 800;
}

.my-world-map-title {
  margin: 0.3rem 0 0;
  color: #e2f7ff;
  font-size: clamp(1.2rem, 2vw, 2rem);
  font-weight: 900;
}

.my-world-map-status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 108px;
  padding: 0.45rem 0.7rem;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
  border: 1px solid rgba(148, 163, 184, 0.22);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-size: 0.6rem;
  font-weight: 800;
}

.my-world-map-status.ready {
  color: #a7f3d0;
  background: rgba(34, 197, 94, 0.12);
  border-color: rgba(34, 197, 94, 0.25);
}

.my-world-map-canvas {
  width: 100%;
  min-height: 420px;
  border-radius: 1rem;
  overflow: hidden;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: linear-gradient(180deg, rgba(8, 17, 29, 0.9), rgba(2, 6, 23, 0.96));
}

.my-world-map-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.9rem;
}

.map-pill {
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(8, 15, 25, 0.8);
  color: #dbeafe;
  border-radius: 999px;
  padding: 0.5rem 0.8rem;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 700;
  transition: all 0.2s ease;
}

.map-pill:hover,
.map-pill.active {
  background: linear-gradient(135deg, rgba(125, 211, 252, 0.2), rgba(103, 232, 249, 0.12));
  color: #ecfeff;
  border-color: rgba(125, 211, 252, 0.4);
}

:deep(.my-world-map-marker-label) {
  background: rgba(2, 6, 23, 0.75);
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem;
  border: 1px solid rgba(125, 211, 252, 0.18);
  box-shadow: 0 0 16px rgba(14, 165, 233, 0.12);
}

@media (max-width: 768px) {
  .my-world-map-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .my-world-map-canvas {
    min-height: 330px;
  }
}
</style>
