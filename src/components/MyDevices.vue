<template>
  <CContainer fluid class="my-devices-page min-vh-100 bg-black text-white font-mono p-4">
    <header class="page-header d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
      <div>
        <div class="tiny text-zinc-500 text-uppercase tracking-widest">MY WORLD / SECURE ACCESS</div>
        <h1 class="display-6 fw-black text-info mb-0">MY DEVICES</h1>
      </div>
      <CButton color="info" variant="outline" class="fw-black italic" @click="router.push('/myworld')">
        BACK TO MY WORLD
      </CButton>
    </header>

    <CRow class="g-4">
      <CCol lg="4">
        <CCard class="bg-zinc-900 border-info text-white shadow-glow h-100">
          <CCardHeader class="fw-black italic text-info">ACTIVE DEVICE</CCardHeader>
          <CCardBody v-if="selectedDevice">
            <div class="detail-status-row mb-3">
              <span class="device-status-pill" :class="selectedDeviceStatusClass">
                {{ selectedDevice.status.toUpperCase() }}
              </span>
            </div>

            <div class="detail-meta mb-3">
              <div class="detail-label text-zinc-500 tiny uppercase">Device</div>
              <div class="detail-value fw-black">{{ selectedDevice.label || 'Unknown device' }}</div>
            </div>

            <div class="detail-meta mb-3">
              <div class="detail-label text-zinc-500 tiny uppercase">Last seen</div>
              <div class="detail-value">{{ formatTimestamp(selectedDevice.lastSeenAt) }}</div>
            </div>

            <div class="detail-meta mb-3">
              <div class="detail-label text-zinc-500 tiny uppercase">Fingerprint hash</div>
              <div class="detail-value code-value">{{ selectedDevice.fingerprintHash || 'Unavailable' }}</div>
            </div>

            <dl class="detail-list">
              <div class="detail-row">
                <dt>Platform</dt>
                <dd>{{ selectedDevice.metadata?.platform || 'unknown' }}</dd>
              </div>
              <div class="detail-row">
                <dt>Language</dt>
                <dd>{{ selectedDevice.metadata?.language || 'unknown' }}</dd>
              </div>
              <div class="detail-row">
                <dt>Timezone</dt>
                <dd>{{ selectedDevice.metadata?.timezone || 'unknown' }}</dd>
              </div>
              <div class="detail-row">
                <dt>Screen</dt>
                <dd>{{ selectedDevice.metadata?.screen || 'unknown' }}</dd>
              </div>
              <div class="detail-row">
                <dt>User agent</dt>
                <dd>{{ selectedDevice.metadata?.userAgent || 'unknown' }}</dd>
              </div>
            </dl>

            <CButton
              class="w-100 mt-3 fw-black italic"
              :color="selectedDevice.status === 'revoked' ? 'success' : 'danger'"
              variant="outline"
              @click="selectedDevice.status === 'revoked' ? trustDevice(selectedDevice.deviceId) : revokeDevice(selectedDevice.deviceId)"
            >
              {{ selectedDevice.status === 'revoked' ? 'UNLOCK DEVICE' : 'LOCK DEVICE' }}
            </CButton>
          </CCardBody>
          <CCardBody v-else class="tiny text-zinc-400">Select a device to inspect its security record.</CCardBody>
        </CCard>
      </CCol>

      <CCol lg="8">
        <CCard class="bg-zinc-900 border-info text-white shadow-glow h-100">
          <CCardHeader class="fw-black italic text-info">DEVICE_MATRIX</CCardHeader>
          <CCardBody>
            <div class="stats-grid mb-4">
              <div class="stat-card">
                <div class="tiny text-zinc-500 uppercase">Trusted</div>
                <div class="stat-value text-success">{{ trustedCount }}</div>
              </div>
              <div class="stat-card">
                <div class="tiny text-zinc-500 uppercase">Pending</div>
                <div class="stat-value text-warning">{{ pendingCount }}</div>
              </div>
              <div class="stat-card">
                <div class="tiny text-zinc-500 uppercase">Locked</div>
                <div class="stat-value text-danger">{{ revokedCount }}</div>
              </div>
            </div>

            <p v-if="currentDeviceMessage" class="device-banner" :class="currentDeviceStatusClass">
              {{ currentDeviceMessage }}
            </p>
            <div v-if="deviceManagementError" class="text-danger tiny mb-3">{{ deviceManagementError }}</div>
            <div v-if="isLoadingDevices" class="tiny text-info">SYNCING_DEVICE_LEDGER...</div>
            <div v-else-if="devices.length === 0" class="tiny text-zinc-400">NO_DEVICE_RECORDS_FOUND.</div>
            <div v-else class="device-list">
              <button
                v-for="device in devices"
                :key="device.deviceId"
                type="button"
                class="device-item"
                :class="{ active: selectedDevice?.deviceId === device.deviceId }"
                @click="selectedDeviceId = device.deviceId"
              >
                <div class="device-main">
                  <div class="device-title-row">
                    <strong>{{ device.label || 'Unknown device' }}</strong>
                    <span class="device-status" :class="`status-${device.status}`">{{ device.status.toUpperCase() }}</span>
                  </div>
                  <div class="tiny text-zinc-400">
                    {{ device.metadata?.platform || 'unknown platform' }} | {{ device.metadata?.language || 'unknown locale' }}
                  </div>
                  <div class="tiny text-zinc-500">DEVICE_ID: {{ device.deviceId }}</div>
                  <div class="tiny text-zinc-500">LAST_SEEN: {{ formatTimestamp(device.lastSeenAt) }}</div>
                </div>

                <div class="device-actions">
                  <CButton
                    v-if="device.status !== 'trusted'"
                    color="success"
                    size="sm"
                    variant="outline"
                    @click.stop="trustDevice(device.deviceId)"
                  >
                    TRUST
                  </CButton>
                  <CButton
                    v-if="device.status !== 'revoked'"
                    color="danger"
                    size="sm"
                    variant="outline"
                    @click.stop="revokeDevice(device.deviceId)"
                  >
                    REVOKE
                  </CButton>
                </div>
              </button>
            </div>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </CContainer>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useDeviceManagement } from '../composables/useDeviceManagement';

const router = useRouter();
const {
  devices,
  currentDevice,
  currentDeviceStatus,
  currentDeviceMessage,
  isLoadingDevices,
  deviceManagementError,
  listDevices,
  trustDevice,
  revokeDevice,
} = useDeviceManagement();

const selectedDeviceId = ref<string | null>(null);

const trustedCount = computed(() => devices.value.filter((device) => device.status === 'trusted').length);
const pendingCount = computed(() => devices.value.filter((device) => device.status === 'pending').length);
const revokedCount = computed(() => devices.value.filter((device) => device.status === 'revoked').length);

const selectedDevice = computed(() => {
  if (!devices.value.length) {
    return null;
  }

  return (
    devices.value.find((device) => device.deviceId === selectedDeviceId.value) ||
    devices.value.find((device) => device.deviceId === currentDevice.value?.deviceId) ||
    devices.value[0]
  );
});

const selectedDeviceStatusClass = computed(() => ({
  'status-trusted': selectedDevice.value?.status === 'trusted',
  'status-pending': selectedDevice.value?.status === 'pending',
  'status-revoked': selectedDevice.value?.status === 'revoked',
}));

const currentDeviceStatusClass = computed(() => ({
  'text-warning': currentDeviceStatus.value === 'pending',
  'text-success': currentDeviceStatus.value === 'trusted',
  'text-danger': currentDeviceStatus.value === 'revoked',
}));

const formatTimestamp = (value: unknown) => {
  if (!value) {
    return 'Not recorded';
  }

  try {
    if (typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      return (value as { toDate: () => Date }).toDate().toLocaleString();
    }

    const date = new Date(value as string | number | Date);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString();
    }
  } catch {
    // ignore and fall through to default
  }

  return String(value);
};

watch(
  devices,
  (nextDevices) => {
    if (!nextDevices.length) {
      selectedDeviceId.value = null;
      return;
    }

    if (!selectedDeviceId.value || !nextDevices.some((device) => device.deviceId === selectedDeviceId.value)) {
      selectedDeviceId.value = currentDevice.value?.deviceId || nextDevices[0]?.deviceId || null;
    }
  },
  { immediate: true },
);

onMounted(() => {
  void listDevices();
});
</script>

<style scoped>
.my-devices-page {
  background: radial-gradient(circle at top, rgba(14, 116, 144, 0.22), transparent 30%), #000;
}

.page-header {
  padding-top: 0.5rem;
}

.shadow-glow {
  box-shadow: 0 0 30px rgba(34, 211, 238, 0.18) !important;
}

.text-info {
  color: #67e8f9 !important;
}

.tiny {
  font-size: 0.65rem;
}

.device-banner {
  margin-bottom: 1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.stat-card {
  padding: 0.9rem;
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.18);
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 900;
  line-height: 1.2;
}

.device-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.device-item {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 10px;
  background: rgba(2, 6, 23, 0.7);
  text-align: left;
  color: inherit;
  width: 100%;
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.device-item.active {
  border-color: rgba(103, 232, 249, 0.8);
  box-shadow: 0 0 18px rgba(103, 232, 249, 0.2);
}

.device-item:hover {
  transform: translateY(-1px);
}

.device-main {
  min-width: 0;
  flex: 1;
}

.device-title-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.device-status {
  font-size: 0.7rem;
  letter-spacing: 0.08em;
}

.status-trusted {
  color: #22c55e;
}

.status-pending {
  color: #facc15;
}

.status-revoked {
  color: #ef4444;
}

.device-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.detail-status-row {
  display: flex;
  justify-content: flex-start;
}

.device-status-pill {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 900;
}

.device-status-pill.status-trusted {
  background: rgba(34, 197, 94, 0.12);
  border: 1px solid rgba(34, 197, 94, 0.32);
  color: #86efac;
}

.device-status-pill.status-pending {
  background: rgba(234, 179, 8, 0.12);
  border: 1px solid rgba(234, 179, 8, 0.3);
  color: #facc15;
}

.device-status-pill.status-revoked {
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: #fca5a5;
}

.detail-meta {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.detail-label {
  letter-spacing: 0.15em;
}

.detail-value {
  word-break: break-word;
  line-height: 1.5;
}

.code-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.72rem;
  color: #dbeafe;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin: 0;
}

.detail-row {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding-top: 0.45rem;
  border-top: 1px solid rgba(148, 163, 184, 0.14);
}

.detail-row dt {
  color: #94a3b8;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.detail-row dd {
  margin: 0;
  color: #e2e8f0;
  line-height: 1.5;
  word-break: break-word;
}

@media (max-width: 767px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .device-item {
    flex-direction: column;
  }
}
</style>
