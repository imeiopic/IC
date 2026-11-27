<template>
  <div class="locality-substrate">
    <header class="locality-header">
      <div class="thread-id">THREAD_0100 // LOCALITY</div>
      <div class="grounding-status" :class="{ solid: isGrounded }">
        {{ isGrounded ? 'PHYSICALLY GROUNDED' : 'SEARCHING FOR COORDINATES' }}
      </div>
    </header>

    <div class="locality-grid">
      <section class="map-panel">
        <div ref="mapRef" class="google-map" aria-label="Current city map"></div>
      </section>

      <aside class="locality-info">
        <div class="coordinate-data">
          <span class="label">Current city</span>
          <h3>{{ localCity }}</h3>
          <p class="lat-long">{{ latitude.toFixed(4) }}° N / {{ longitude.toFixed(4) }}° W</p>
        </div>

        <div class="mesh-density">
          <label>Local node density</label>
          <div class="density-map">
            <div v-for="node in localNodes" :key="node.id" class="node-blip" :style="node.style"></div>
          </div>
          <span>{{ localNodes.length }} nodes sighted in this sector</span>
        </div>
      </aside>
    </div>

    <footer class="locality-footer">
      <div class="multiplier-zone">
        Local multiplier: <strong>1.1x</strong>
      </div>
      <button type="button" @click="refreshGrounding" class="refresh-btn">
        Re-sync physical space
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ensureGoogleMapsLoaded } from '@/utils/googleMaps';

const mapRef = ref<HTMLElement | null>(null);
const isGrounded = ref(false);
const localCity = ref('Locating current city…');
const latitude = ref(0);
const longitude = ref(0);
const localNodes = ref<Array<{ id: number; style: Record<string, string> }>>([]);

let mapInstance: any = null;
let cityMarker: any = null;

const setFallbackLocation = () => {
  latitude.value = 41.4993;
  longitude.value = -81.6944;
  localCity.value = 'Cleveland, OH';
  isGrounded.value = true;
};

const updateDensityDots = () => {
  const dots = Array.from({ length: 18 }, (_, index) => ({
    id: index,
    style: {
      background: index % 3 === 0 ? '#67e8f9' : '#34d399',
      opacity: String(0.45 + ((index % 7) + 1) / 12),
    },
  }));

  localNodes.value = dots;
};

const updateMap = async (lat: number, lng: number) => {
  const mapsReady = await ensureGoogleMapsLoaded(['places']);
  if (!mapsReady || !mapRef.value || !(window as any).google?.maps?.Map) {
    return;
  }

  const position = { lat, lng };
  if (!mapInstance) {
    mapInstance = new (window as any).google.maps.Map(mapRef.value, {
      center: position,
      zoom: 12,
      disableDefaultUI: true,
      fullscreenControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      zoomControl: false,
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#051c2c' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#9eddf7' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#06131d' }] },
        { featureType: 'water', stylers: [{ color: '#0a2c46' }] },
        { featureType: 'landscape', stylers: [{ color: '#112f3d' }] },
        { featureType: 'road', stylers: [{ visibility: 'off' }] },
        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
      ],
    });
  } else {
    mapInstance.setCenter(position);
    mapInstance.setZoom(12);
  }

  if (!cityMarker) {
    cityMarker = new (window as any).google.maps.Marker({
      position,
      map: mapInstance,
      title: localCity.value,
      icon: {
        path: (window as any).google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: '#67e8f9',
        fillOpacity: 1,
        strokeColor: '#e0f2fe',
        strokeWeight: 2,
      },
    });
  } else {
    cityMarker.setPosition(position);
    cityMarker.setTitle(localCity.value);
  }
};

const resolveLocality = async (latValue: number, lngValue: number) => {
  latitude.value = latValue;
  longitude.value = lngValue;
  isGrounded.value = true;

  if (!(window as any).google?.maps?.Geocoder) {
    return;
  }

  const geocoder = new (window as any).google.maps.Geocoder();
  const response = await geocoder.geocode({ location: { lat: latValue, lng: lngValue } });
  const match = response.results[0];
  const cityName = match?.formatted_address || 'Current city';
  localCity.value = cityName;

  if (cityName && cityName !== 'Current city') {
    localCity.value = cityName;
  }
};

const refreshGrounding = () => {
  if (!navigator.geolocation) {
    setFallbackLocation();
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const nextLat = position.coords.latitude;
      const nextLng = position.coords.longitude;
      await resolveLocality(nextLat, nextLng);
      await updateMap(nextLat, nextLng);
    },
    () => {
      setFallbackLocation();
      void updateMap(latitude.value, longitude.value);
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
  );
};

onMounted(async () => {
  updateDensityDots();

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const nextLat = position.coords.latitude;
        const nextLng = position.coords.longitude;
        await resolveLocality(nextLat, nextLng);
        await updateMap(nextLat, nextLng);
      },
      () => {
        setFallbackLocation();
        void updateMap(latitude.value, longitude.value);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
    return;
  }

  setFallbackLocation();
  await updateMap(latitude.value, longitude.value);
});
</script>

<style scoped>
.locality-substrate {
  display: grid;
  gap: 1.25rem;
  padding: 1.5rem;
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 18px;
  background: rgba(2, 6, 23, 0.9);
  color: #e0f2fe;
}

.locality-header,
.locality-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.thread-id {
  color: #67e8f9;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.72rem;
}

.grounding-status {
  padding: 0.38rem 0.7rem;
  border-radius: 999px;
  border: 1px solid rgba(103, 232, 249, 0.28);
  background: rgba(8, 47, 73, 0.18);
  color: #fef3c7;
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.grounding-status.solid {
  color: #bbf7d0;
  border-color: rgba(74, 222, 128, 0.38);
  background: rgba(20, 83, 45, 0.22);
}

.locality-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(220px, 0.9fr);
  gap: 1rem;
}

.map-panel,
.locality-info {
  border: 1px solid rgba(103, 232, 249, 0.18);
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.7);
  overflow: hidden;
}

.google-map {
  width: 100%;
  min-height: 360px;
  background: rgba(15, 23, 42, 0.9);
}

.locality-info {
  display: grid;
  gap: 1rem;
  padding: 1rem;
}

.coordinate-data {
  display: grid;
  gap: 0.5rem;
}

.coordinate-data .label,
.mesh-density label {
  color: #7dd3fc;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.coordinate-data h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #f0f9ff;
}

.lat-long {
  margin: 0;
  color: #a5f3fc;
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.mesh-density {
  display: grid;
  gap: 0.7rem;
}

.density-map {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-height: 80px;
  padding: 0.8rem;
  border: 1px solid rgba(103, 232, 249, 0.14);
  border-radius: 12px;
  background: rgba(2, 6, 23, 0.7);
}

.node-blip {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 10px currentColor;
}

.mesh-density span {
  color: rgba(224, 242, 254, 0.8);
  font-size: 0.8rem;
}

.multiplier-zone {
  color: rgba(224, 242, 254, 0.84);
}

.multiplier-zone strong {
  color: #facc15;
}

.refresh-btn {
  border: 1px solid rgba(250, 204, 21, 0.45);
  background: rgba(250, 204, 21, 0.12);
  color: #fef3c7;
  cursor: pointer;
  border-radius: 999px;
  padding: 0.75rem 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

@media (max-width: 768px) {
  .locality-grid {
    grid-template-columns: 1fr;
  }

  .locality-header,
  .locality-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
