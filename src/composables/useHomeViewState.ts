import { computed, ref } from 'vue';
import type { HomeContentConfig } from '../config/homeViewConfig';
import { getMyLocation } from '../utils/getMyLocation';

interface HomeUserStoreLike {
  currentUser?: { uid?: string } | null;
  userRole?: string;
}

export function useHomeViewState(userStore: HomeUserStoreLike, onBootComplete?: () => void) {
  const currentCoords = ref({ lat: 41.81, lng: -87.62 });
  const currentCountry = ref('UNKNOWN');
  const currentNodeId = ref('Anonymous_Node');
  const activationDate = ref('SYNCING...');
  const systemStatus = ref('INITIALIZING...');
  const bootLines = ref<string[]>([]);
  const isLoading = ref(true);

  let bootInterval: ReturnType<typeof setInterval> | undefined;
  let bootTimeout: ReturnType<typeof setTimeout> | undefined;

  const isAuthenticated = computed(() => !!userStore.currentUser);

  const clearBootTimers = () => {
    if (bootInterval) {
      clearInterval(bootInterval);
      bootInterval = undefined;
    }

    if (bootTimeout) {
      clearTimeout(bootTimeout);
      bootTimeout = undefined;
    }
  };

  const startBoot = (contentConfig: HomeContentConfig) => {
    clearBootTimers();

    const authLabel = userStore.currentUser ? contentConfig.bootLabels.authenticated : contentConfig.bootLabels.standby;
    const locationLabel = currentCountry.value || contentConfig.bootLabels.unknown;
    const nodeLabel = currentNodeId.value || contentConfig.bootLabels.unknownNode;

    const sequence = [
      contentConfig.bootLineTemplates.sighting.replace('{location}', locationLabel.toUpperCase()),
      contentConfig.bootLineTemplates.protocol.replace('{authLabel}', authLabel),
      contentConfig.bootLineTemplates.resonance.replace('{nodeLabel}', nodeLabel),
      contentConfig.bootLineTemplates.equity.replace('{equityLabel}', isAuthenticated.value ? contentConfig.bootLabels.active : contentConfig.bootLabels.pending),
      contentConfig.bootLineTemplates.complete,
    ];

    let count = 0;
    bootLines.value = [];

    bootInterval = window.setInterval(() => {
      if (count < sequence.length) {
        bootLines.value.push(sequence[count++]);
      } else {
        clearBootTimers();
        bootTimeout = window.setTimeout(() => {
          isLoading.value = false;
          onBootComplete?.();
        }, 500);
      }
    }, 400);
  };

  const initialize = async (contentConfig: HomeContentConfig) => {
    const now = new Date();
    activationDate.value = now.toLocaleDateString(undefined, {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).toUpperCase();

    systemStatus.value = userStore.currentUser ? 'AUTHENTICATED' : 'STANDBY';

    startBoot(contentConfig);

    try {
      const loc = await getMyLocation();
      currentCoords.value = { lat: loc.lat, lng: loc.lng };
      currentCountry.value = [loc.city, loc.region].filter(Boolean).join(', ') || 'UNKNOWN';
      currentNodeId.value = userStore.currentUser?.uid ? `NODE_${userStore.currentUser.uid.slice(0, 6).toUpperCase()}` : 'ANONYMOUS_NODE';
    } catch {
      currentCountry.value = 'UNKNOWN';
      currentNodeId.value = userStore.currentUser?.uid ? `NODE_${userStore.currentUser.uid.slice(0, 6).toUpperCase()}` : 'ANONYMOUS_NODE';
    }
  };

  const stop = () => {
    clearBootTimers();
  };

  return {
    currentCoords,
    currentCountry,
    currentNodeId,
    activationDate,
    systemStatus,
    bootLines,
    isLoading,
    isAuthenticated,
    initialize,
    startBoot,
    clearBootTimers,
    stop,
  };
}
