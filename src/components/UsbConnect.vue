<template>
  <div class="usb-shell">
    <div class="topbar">
      <div>
        <div class="eyebrow">IOPIC // USB LINK</div>
        <h1>USB_CONNECT</h1>
      </div>
      <button class="ghost-btn" @click="router.push('/qrc')">BACK_TO_HANDSHAKE_HUB</button>
    </div>

    <div class="usb-panel">
      <div class="device-stage">
        <div class="usb-port" :class="{ connected }">
          <div class="port-capsule"></div>
          <div class="signal-wave" v-for="index in 5" :key="index" :style="{ animationDelay: `${index * 0.2}s` }" />
        </div>
        <div class="device-badge" :class="{ connected }">
          {{ connected ? 'LINK_SECURED' : 'WAITING_FOR_DEVICE' }}
        </div>
      </div>

      <div class="status-stack">
        <div class="status-row">
          <span class="label">STATUS</span>
          <strong>{{ statusText }}</strong>
        </div>

        <div class="status-row">
          <span class="label">PORT</span>
          <strong>{{ portLabel }}</strong>
        </div>

        <div class="button-stack">
          <button class="primary-btn" @click="connectUsb" :disabled="isRequesting">
            {{ isRequesting ? 'REQUESTING_ACCESS...' : connected ? 'USB_SESSION_ACTIVE' : 'CONNECT_USB_DEVICE' }}
          </button>
          <button class="secondary-btn" @click="connected = false">
            {{ connected ? 'DISCONNECT' : 'RESET' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const connected = ref(false);
const isRequesting = ref(false);
const errorMessage = ref('');

const statusText = computed(() => {
  if (errorMessage.value) {
    return errorMessage.value;
  }

  return connected.value ? 'USB_BRIDGE_ESTABLISHED' : 'AWAITING_USB_DEVICE';
});

const portLabel = computed(() =>
  connected.value ? 'USB-C / DEVICE_READY' : 'USB-C / STANDBY'
);

const connectUsb = async () => {
  const usb = (navigator as Navigator & { usb?: { requestDevice: (options: { filters: Array<Record<string, unknown>> }) => Promise<any> } }).usb;

  if (!usb) {
    errorMessage.value = 'USB access unavailable in this browser.';
    return;
  }

  try {
    isRequesting.value = true;
    errorMessage.value = '';
    await usb.requestDevice({ filters: [] });
    connected.value = true;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown USB access error';
    errorMessage.value = `USB connection failed: ${message}`;
    connected.value = false;
  } finally {
    isRequesting.value = false;
  }
};
</script>

<style scoped>
.usb-shell {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(30, 78, 98, 0.62), rgba(2, 6, 12, 1) 58%);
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
  color: #a5f3fc;
}

h1 {
  margin-top: 8px;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
}

.ghost-btn,
.primary-btn,
.secondary-btn {
  border: 1px solid rgba(165, 243, 252, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #f0f9ff;
  padding: 0.8rem 1.1rem;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 700;
  transition: 0.2s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #22d3ee, #0ea5e9);
  color: #02131a;
  border-color: transparent;
}

.primary-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}

.secondary-btn {
  border-color: rgba(148, 163, 184, 0.4);
}

.usb-panel {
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

.device-stage {
  position: relative;
  min-height: 470px;
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(180deg, rgba(8, 15, 25, 0.92), rgba(1, 7, 13, 0.98));
  border: 1px solid rgba(125, 211, 252, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
}

.usb-port {
  position: relative;
  width: min(76%, 500px);
  height: 220px;
  border-radius: 28px;
  border: 2px solid rgba(148, 163, 184, 0.4);
  background: rgba(15, 23, 42, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.05);
}

.usb-port::before {
  content: '';
  position: absolute;
  inset: 24px;
  border-radius: 20px;
  border: 1px solid rgba(125, 211, 252, 0.25);
}

.usb-port.connected {
  border-color: rgba(34, 211, 238, 0.9);
  box-shadow: 0 0 18px rgba(34, 211, 238, 0.35);
}

.port-capsule {
  position: relative;
  width: 44%;
  height: 60%;
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(15, 118, 110, 0.4), rgba(8, 47, 73, 0.24));
  border: 1px solid rgba(125, 211, 252, 0.25);
}

.port-capsule::before,
.port-capsule::after {
  content: '';
  position: absolute;
  top: 20%;
  bottom: 20%;
  width: 16px;
  border-radius: 999px;
  background: rgba(165, 243, 252, 0.8);
}

.port-capsule::before { left: 16px; }
.port-capsule::after { right: 16px; }

.signal-wave {
  position: absolute;
  inset: auto 18% 26px 18%;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.8), transparent);
  opacity: 0;
  animation: pulse-wave 2s infinite ease-in-out;
}

.device-badge {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(148, 163, 184, 0.35);
  color: #f0f9ff;
  border-radius: 999px;
  padding: 0.55rem 1rem;
  font-size: 0.78rem;
  letter-spacing: 0.12em;
}

.device-badge.connected {
  border-color: rgba(34, 211, 238, 0.8);
  color: #a5f3fc;
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.3);
}

.status-stack {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}

.status-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 0.9rem 1rem;
  border: 1px solid rgba(125, 211, 252, 0.14);
  background: rgba(15, 23, 42, 0.75);
  border-radius: 12px;
}

.label {
  color: #a5b4fc;
  font-size: 0.7rem;
  letter-spacing: 0.15em;
}

.button-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@keyframes pulse-wave {
  0% {
    opacity: 0;
    transform: scaleX(0.7);
  }
  20% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: scaleX(1.15);
  }
}
</style>
