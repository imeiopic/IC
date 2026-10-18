import { onMounted, onUnmounted, ref } from 'vue';

export function useWiFi() {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const isOnline = ref(nav?.onLine ?? true);
  const connectionType = ref(nav?.connection?.effectiveType ?? 'unknown');
  const downlink = ref(nav?.connection?.downlink ?? null);
  const rtt = ref(nav?.connection?.rtt ?? null);

  const updateNetworkStatus = () => {
    if (!nav) {
      return;
    }

    isOnline.value = nav.onLine;
    if (nav.connection) {
      connectionType.value = nav.connection.effectiveType ?? 'unknown';
      downlink.value = nav.connection.downlink ?? null;
      rtt.value = nav.connection.rtt ?? null;
    }
  };

  onMounted(() => {
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);
    nav?.connection?.addEventListener?.('change', updateNetworkStatus);
  });

  onUnmounted(() => {
    window.removeEventListener('online', updateNetworkStatus);
    window.removeEventListener('offline', updateNetworkStatus);
    nav?.connection?.removeEventListener?.('change', updateNetworkStatus);
  });

  return {
    isOnline,
    connectionType,
    downlink,
    rtt,
  };
}
