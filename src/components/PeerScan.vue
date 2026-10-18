<template>
  <div class="scan-shell">
    <div class="topbar">
      <div>
        <div class="eyebrow">IOPIC // PEER SCAN</div>
        <h1>PEER_SCAN_QRC</h1>
      </div>
      <button class="ghost-btn" @click="router.push('/qrc')">GENERATE QR</button>
    </div>

    <div class="scan-panel">
      <div class="camera-stage">
        <video ref="videoElement" />
        <div v-if="!cameraActive" class="camera-overlay">ACTIVATING SCANNER...</div>
        <div v-if="scanResult" class="success-overlay">
          <span>PEER SIGHTED</span>
        </div>
      </div>

      <div class="status-stack">
        <div class="status-row">
          <span class="label">STATUS</span>
          <strong>{{ scanResult ? 'HANDSHAKE READY' : errorMessage || (cameraActive ? 'SCANNING FOR PEER PULSE...' : 'WAITING FOR CAMERA') }}</strong>
        </div>

        <div v-if="scanResult" class="status-row">
          <span class="label">PEER_ID</span>
          <strong>{{ scanResult.peerId }}</strong>
        </div>

        <div v-if="scanResult" class="status-row quote">
          <span class="label">QUOTE</span>
          <strong>${{ scanConnectionFee.usd.toFixed(3) }} USD / {{ ValueMesh.quoteQrScanConnection('io').io.toFixed(3) }} IO</strong>
        </div>

        <div class="button-stack">
          <button class="primary-btn" @click="initiatePeerConnection">INITIATE_PEER_CONNECTION</button>
          <button class="secondary-btn" @click="cameraActive ? stopScanner() : startScanner()">
            {{ cameraActive ? 'DEACTIVATE_CAMERA' : 'ACTIVATE_CAMERA' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import QrScanner from 'qr-scanner';
import { useRoute, useRouter } from 'vue-router';
import { pickVideoConstraints } from '@/utils/camera';
import { acceptPeerHandshake, extractPeerIdFromUrl } from '@/utils/peerConnections';
import { useAuth } from '@/composables/useAuth';
import { ValueMesh } from '@/services/ValueMesh';

const route = useRoute();
const router = useRouter();
const { user } = useAuth();

const videoElement = ref<HTMLVideoElement | null>(null);
const qrScanner = ref<QrScanner | null>(null);
const cameraActive = ref(false);
const scanResult = ref<{ peerId: string } | null>(null);
const errorMessage = ref('');
const scanConnectionFee = ValueMesh.quoteQrScanConnection();

const startScanner = async () => {
  errorMessage.value = '';
  if (!videoElement.value) {
    errorMessage.value = 'Video element not found.';
    return;
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter((device) => device.kind === 'videoinput');
    const constraints = pickVideoConstraints('qr', videoDevices);

    qrScanner.value = new QrScanner(
      videoElement.value,
      (result: any) => {
        handleScanResult(result.data);
        stopScanner();
      },
      {
        highlightScanRegion: true,
        highlightCodeOutline: true,
        maxScansPerSecond: 5,
        preferredCamera: 'environment',
        constraints: { video: constraints },
      } as any
    );

    await qrScanner.value.start();
    cameraActive.value = true;
  } catch (err: any) {
    errorMessage.value = `Failed to start camera: ${err.message || 'Unknown error'}`;
    cameraActive.value = false;
  }
};

const stopScanner = () => {
  if (qrScanner.value) {
    qrScanner.value.stop();
    qrScanner.value.destroy();
    qrScanner.value = null;
    cameraActive.value = false;
  }
};

const handleScanResult = (data: string) => {
  const peerId = extractPeerIdFromUrl(data);
  if (peerId) {
    scanResult.value = { peerId };
    errorMessage.value = '';
    return;
  }

  errorMessage.value = 'Invalid QR code: missing peerId.';
};

const currentUserId = computed(() => user.value?.uid || 'anonymous');

const initiatePeerConnection = async () => {
  if (!scanResult.value?.peerId) {
    errorMessage.value = 'No peer QR code scanned yet.';
    return;
  }

  try {
    await acceptPeerHandshake(scanResult.value.peerId, currentUserId.value);
    router.push('/ideal');
  } catch (err: any) {
    errorMessage.value = `Failed to initiate peer connection: ${err.message || 'Unknown error'}`;
  }
};

onMounted(async () => {
  const peerIdFromQuery = typeof route.query.peerId === 'string' ? route.query.peerId : null;
  if (peerIdFromQuery) {
    scanResult.value = { peerId: peerIdFromQuery };
    return;
  }

  await startScanner();
});

onUnmounted(() => {
  stopScanner();
});
</script>

<style scoped>
.scan-shell {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(10, 37, 48, 0.75), rgba(2, 6, 12, 1) 58%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}
.topbar {
  max-width: 1100px;
  margin: 0 auto 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.eyebrow {
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  color: #7dd3fc;
}
h1 {
  margin-top: 8px;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
}
.ghost-btn,
.primary-btn,
.secondary-btn {
  border: 1px solid rgba(125, 211, 252, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #f0f9ff;
  padding: 0.8rem 1.1rem;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 700;
  transition: 0.2s ease;
}
.primary-btn {
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #04151d;
  border-color: transparent;
}
.secondary-btn {
  border-color: rgba(148, 163, 184, 0.4);
}
.scan-panel {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(300px, 0.9fr);
  gap: 24px;
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 26px;
  padding: 24px;
}
.camera-stage {
  position: relative;
  background: rgba(2, 6, 12, 0.8);
  min-height: 470px;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(125, 211, 252, 0.2);
}
.camera-stage video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  background: #010b12;
}
.camera-overlay,
.success-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 6, 12, 0.3);
  color: #9fe7ff;
  font-size: 0.8rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.success-overlay {
  background: rgba(34, 197, 94, 0.18);
  color: #dcfce7;
  font-weight: 700;
}
.status-stack {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}
.status-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(148, 163, 184, 0.18);
}
.label {
  color: #7dd3fc;
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.status-row strong {
  color: #f8fafc;
  font-size: 0.96rem;
  word-break: break-all;
}
.quote strong {
  color: #c7f9cc;
}
.button-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
@media (max-width: 820px) {
  .scan-panel {
    grid-template-columns: 1fr;
  }
  .topbar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
