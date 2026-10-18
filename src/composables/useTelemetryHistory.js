import { ref, onMounted } from 'vue';
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '@/firebaseConfig';

export function useTelemetryHistory(clusterId = 'cluster_global_genesis') {
  const historicalLogs = ref([]);
  const isLoading = ref(false);
  const errorMessage = ref(null);

  const fetchTelemetryHistory = async (maxLogs = 50) => {
    isLoading.value = true;
    errorMessage.value = null;

    try {
      const logsRef = collection(db, 'vre_clusters', clusterId, 'telemetry_logs');
      const logsQuery = query(logsRef, orderBy('timestamp', 'desc'), limit(maxLogs));
      const snapshot = await getDocs(logsQuery);

      historicalLogs.value = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch (error) {
      console.error('[VRE-FIRESTORE] Failed to fetch telemetry history:', error);
      errorMessage.value = error instanceof Error ? error.message : 'Unknown telemetry history error';
      historicalLogs.value = [];
    } finally {
      isLoading.value = false;
    }
  };

  onMounted(() => {
    fetchTelemetryHistory();
  });

  return {
    historicalLogs,
    isLoading,
    errorMessage,
    fetchTelemetryHistory,
  };
}
