<template>
  <div class="wifi-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">My World / Shared access</p>
        <h1>MY WIFI</h1>
      </div>
      <div class="header-actions">
        <button class="secondary-button" @click="copyWifiInfo">COPY_WIFI_INFO</button>
        <button class="primary-button" @click="router.push('/mygroups')">MY_GROUPS</button>
      </div>
    </header>

    <section class="panel-grid">
      <article class="info-panel">
        <h2>Network details</h2>

        <div class="detail-row">
          <span>Network name</span>
          <strong>{{ wifiName }}</strong>
        </div>

        <div class="detail-row">
          <span>Password</span>
          <strong>{{ showPassword ? wifiPassword : '••••••••' }}</strong>
        </div>

        <div class="detail-row">
          <span>Security</span>
          <strong>WPA2</strong>
        </div>

        <div class="button-row">
          <button class="ghost-button" @click="showPassword = !showPassword">
            {{ showPassword ? 'HIDE_PASSWORD' : 'SHOW_PASSWORD' }}
          </button>
          <button class="ghost-button" @click="copyWifiInfo">COPY_CREDENTIALS</button>
        </div>
      </article>

      <article class="qr-panel">
        <h2>Share wifi qr</h2>
        <div class="qr-wrap">
          <qrcode-vue :value="wifiQrValue" :size="220" background="#fff" foreground="#101827" />
        </div>
        <p class="share-copy">Invite trusted people to connect to this network directly from the QR code.</p>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import QrcodeVue from 'qrcode.vue';

const router = useRouter();
const wifiName = ref('IOPIC_HOME');
const wifiPassword = ref('IOPIC-Home-2026');
const showPassword = ref(false);

const wifiQrValue = computed(() => `WIFI:T:WPA;S:${wifiName.value};P:${wifiPassword.value};;`);

const copyWifiInfo = async () => {
  const payload = `Wi-Fi name: ${wifiName.value}\nPassword: ${wifiPassword.value}\nQR payload: ${wifiQrValue.value}`;

  try {
    if (navigator?.clipboard) {
      await navigator.clipboard.writeText(payload);
    }
  } catch (error) {
    console.warn('Unable to copy Wi‑Fi data', error);
  }
};
</script>

<style scoped>
.wifi-page {
  min-height: 100vh;
  background: radial-gradient(circle at center, rgba(15, 23, 42, 0.95), rgba(2, 6, 12, 1) 58%);
  color: #ecfeff;
  padding: 40px 24px 80px;
}

.page-header {
  max-width: 1100px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  color: #7dd3fc;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: 0.08em;
}

.header-actions,
.button-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.primary-button,
.secondary-button,
.ghost-button {
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #f0f9ff;
  padding: 0.8rem 1.1rem;
  cursor: pointer;
  font-weight: 700;
}

.primary-button {
  background: linear-gradient(135deg, #22d3ee, #38bdf8);
  color: #03161d;
  border-color: transparent;
}

.panel-grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(250px, 0.9fr);
  gap: 24px;
}

.info-panel,
.qr-panel {
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 24px;
  padding: 24px;
}

h2 {
  margin-top: 0;
  font-size: 1.1rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 0.9rem 1rem;
  border: 1px solid rgba(125, 211, 252, 0.12);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.7);
  margin-bottom: 12px;
}

.detail-row span {
  color: #93c5fd;
}

.qr-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  background: #fff;
  border-radius: 24px;
  padding: 18px;
  width: fit-content;
  margin: 0 auto 12px;
}

.share-copy {
  text-align: center;
  color: #cbd5e1;
  line-height: 1.5;
  margin: 0;
}

@media (max-width: 768px) {
  .page-header,
  .panel-grid {
    grid-template-columns: 1fr;
    display: grid;
  }

  .page-header {
    justify-content: stretch;
  }

  .header-actions,
  .button-row {
    width: 100%;
  }

  .primary-button,
  .secondary-button,
  .ghost-button {
    width: 100%;
  }
}
</style>
