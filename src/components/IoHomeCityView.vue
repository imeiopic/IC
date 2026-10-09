<template>
  <div class="city-view-container bg-black border border-zinc-800 rounded overflow-hidden position-relative" style="height: 500px">
    
    <div class="search-bar-wrapper position-absolute top-0 start-0 p-3 z-index-2 w-100">
      <div class="d-flex gap-2 mb-2">
        <input
          type="text"
          v-model="searchQuery"
          @keyup.enter="searchAddress"
          placeholder="Enter address or location..."
          class="form-control extra-tiny bg-black border border-zinc-700 text-white p-2 rounded flex-grow-1"
        />
        <button @click="searchAddress" class="btn btn-sm btn-outline-info extra-tiny font-black">SEARCH</button>
      </div>

      <div v-if="errorMessage" class="text-center text-danger extra-tiny mb-2">{{ errorMessage }}</div>

      <div class="save-location-section bg-black-50 blur-bg p-2 rounded border border-zinc-700 mb-2">
        <div class="d-flex gap-2 align-items-center mb-2">
          <input
            type="text"
            v-model="locationName"
            placeholder="Name this location..."
            class="form-control extra-tiny bg-black border border-zinc-700 text-white p-1 rounded flex-grow-1"
          />
          <button @click="saveCurrentLocation" class="btn btn-sm btn-outline-success extra-tiny font-black" :disabled="!locationName.trim()">SAVE</button>
        </div>
        
        <div v-if="sharedMessage" class="text-center text-success extra-tiny mb-2">{{ sharedMessage }}</div>
        
        <div v-if="savedLocations.length > 0">
          <h6 class="extra-tiny text-info uppercase font-black mb-1">Saved Locations:</h6>
          <div v-for="(loc, index) in savedLocations" :key="index" class="d-flex justify-content-between align-items-center gap-2 mb-1">
            <span class="tiny text-zinc-300 flex-grow-1">{{ loc.name }}</span>
            <button @click="loadLocation(loc)" class="btn btn-sm btn-outline-primary extra-tiny font-black">LOAD</button>
            <button @click="shareLocation(loc)" class="btn btn-sm btn-outline-secondary extra-tiny font-black">SHARE</button>
            <button @click="deleteLocation(index)" class="btn btn-sm btn-outline-danger extra-tiny font-black">DEL</button>
          </div>
        </div>
      </div>
    </div>

    <div class="vre-locality-selector position-absolute bottom-0 start-0 p-3 z-index-2 w-100">
      <label for="vre-select" class="extra-tiny text-zinc-400 uppercase mb-1 d-block">SIGHT VRE LOCALITY:</label>
      <select
        id="vre-select"
        v-model="selectedVRELocality"
        class="form-select form-select-sm bg-black border border-zinc-700 text-white extra-tiny"
        @change="updateMapFromVRELocality"
      >
        <option value="">-- Select a VRE Locality --</option>
        <option v-for="loc in vreDisplayStrings" :key="loc" :value="loc">{{ loc }}</option>
      </select>
      <div v-if="vreLocalityError" class="text-danger extra-tiny mt-2">{{ vreLocalityError }}</div>
    </div>

    <div id="street-view-panorama" class="w-100 h-100"></div>
    
    <div class="overlay-text position-absolute top-50 start-50 translate-middle text-center text-white opacity-50">
      <h4 class="font-black mb-0">CLUSTER_STREET_VIEW: CLE_US</h4>
      <p class="extra-tiny text-zinc-500 uppercase">Sighting Grounded Reality</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { parseVRELocality, VRE_LOCALITIES, type VRELocalityData } from '../utils/spatial';

declare global {
  interface Window { initStreetView: () => void; google: any; }
}

const route = useRoute();
const router = useRouter();
const props = defineProps({ lat: { type: Number, default: 41.4993 }, lng: { type: Number, default: -81.6944 } });

const panorama = ref<google.maps.StreetViewPanorama | null>(null);
const searchQuery = ref('');
const geocoder = ref<google.maps.Geocoder | null>(null);
const errorMessage = ref('');
const sharedMessage = ref('');
const locationName = ref('');
const LOCAL_STORAGE_KEY = 'io_home_city_view_saved_locations';

interface SavedLocation { name: string; lat: number; lng: number; }
const savedLocations = ref<SavedLocation[]>([]);

const googleMapsScriptLoaded = ref(false);
const selectedVRELocality = ref<string>('');
const vreLocalityError = ref<string | null>(null);
const vreLocalities = ref<VRELocalityData[]>(VRE_LOCALITIES);
const vreDisplayStrings = computed(() => vreLocalities.value.map((loc) => loc.displayString));

// Persistence watcher
watch(savedLocations, (newVal) => localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newVal)), { deep: true });

const loadGoogleMapsScript = () => {
  if (googleMapsScriptLoaded.value) return;
  const script = document.createElement('script');
  script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places&callback=initStreetView`;
  script.async = true; script.defer = true;
  document.head.appendChild(script);
  window.initStreetView = () => {
    googleMapsScriptLoaded.value = true;
    geocoder.value = new window.google.maps.Geocoder();
    initPanorama();
  };
};

const initPanorama = () => {
  if (!googleMapsScriptLoaded.value || !window.google) return;
  const streetViewDiv = document.getElementById('street-view-panorama');
  if (streetViewDiv) {
    panorama.value = new window.google.maps.StreetViewPanorama(streetViewDiv, {
      position: { lat: route.query.lat ? parseFloat(route.query.lat as string) : props.lat, lng: route.query.lng ? parseFloat(route.query.lng as string) : props.lng },
      pov: { heading: 270, pitch: 0 },
      addressControl: false, linksControl: false, panControl: false, zoomControl: false,
      enableCloseButton: false, fullscreenControl: false, motionTrackingControl: false, showRoadLabels: false,
      source: window.google.maps.StreetViewSource.OUTDOOR
    });
  }
};

const searchAddress = () => {
  if (!searchQuery.value.trim() || !geocoder.value) return;
  geocoder.value.geocode({ address: searchQuery.value }, (results: any, status: string) => {
    if (status === 'OK' && results?.[0]) panorama.value?.setPosition(results[0].geometry.location);
    else errorMessage.value = `Location not found: ${status}`;
  });
};

const saveCurrentLocation = () => {
  const pos = panorama.value?.getPosition();
  if (pos && locationName.value.trim()) {
    savedLocations.value.push({ name: locationName.value.trim(), lat: pos.lat(), lng: pos.lng() });
    locationName.value = '';
  }
};

const loadLocation = (loc: SavedLocation) => panorama.value?.setPosition({ lat: loc.lat, lng: loc.lng });
const deleteLocation = (index: number) => savedLocations.value.splice(index, 1);

const shareLocation = async (loc: SavedLocation) => {
  const shareUrl = `${window.location.origin}${route.path}?lat=${loc.lat}&lng=${loc.lng}&name=${encodeURIComponent(loc.name)}`;
  await navigator.clipboard.writeText(shareUrl);
  sharedMessage.value = 'Link copied!';
  setTimeout(() => sharedMessage.value = '', 3000);
};

const updateMapFromVRELocality = () => {
  const data = vreLocalities.value.find(l => l.displayString === selectedVRELocality.value);
  if (data && panorama.value) {
    panorama.value.setPosition({ lat: data.lat, lng: data.lng });
    searchQuery.value = parseVRELocality(data.displayString).cityName;
  }
};

onMounted(() => {
  loadGoogleMapsScript();
  const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (saved) savedLocations.value = JSON.parse(saved);
});

onUnmounted(() => { if (window.initStreetView) delete (window as any).initStreetView; });
</script>

<style scoped>
.font-black { font-weight: 900; }
.extra-tiny { font-size: 0.6rem; }
.blur-bg { backdrop-filter: blur(8px); }
.bg-black-50 { background: rgba(0, 0, 0, 0.7); }
.tiny { font-size: 0.75rem; }
.vre-locality-selector { max-width: 300px; left: 50%; transform: translateX(-50%); }
</style>