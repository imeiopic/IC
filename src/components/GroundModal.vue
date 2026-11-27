<template>
  <div class="modal-backdrop" @click.self="handleClose">
    <div class="panel-card ground-modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="panel-header">
        <p class="eyebrow">IOPIC.WORLD &bull; OPERATING LAYER</p>
        <h2 id="modal-title">Ground Your Mesh Node</h2>
        <p class="modal-subtitle">Anchoring identity across the Virtual Real Earth ($I = VR^2$).</p>
      </div>

      <div class="grounding-status" :class="{ anchored: isAnchored }">
        <span class="status-dot" aria-hidden="true"></span>
        {{ isAnchored ? 'Node successfully anchored' : 'Synchronizing 16-thread mesh...' }}
      </div>

      <div class="grounding-details">
        <div class="metric-row">
          <span class="metric-label">Geospatial Stratum</span>
          <span class="metric-value">4D Active Grid</span>
        </div>
        <div class="metric-row">
          <span class="metric-label">Verification Protocol</span>
          <span class="metric-value">Peer-Vouched Sovereign Trust</span>
        </div>
        <div class="metric-row">
          <span class="metric-label">Governing Equation</span>
          <span class="metric-value">I = VR² Equilibrium</span>
        </div>
      </div>

      <div v-if="errorMessage" class="message error-message">{{ errorMessage }}</div>

      <div class="cta-row">
        <button
          class="secondary-button"
          type="button"
          @click="handleClose"
        >
          Return Home
        </button>
        <button
          class="primary-button"
          :class="{ active: isAnchored }"
          type="button"
          :disabled="!isAnchored"
          @click="completeGrounding"
        >
          Enter Operating Layer
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'anchored'): void;
}>();

const isAnchored = ref(false);
const errorMessage = ref('');

// Simulate node grounding synchronization across the mesh
onMounted(() => {
  const timer = setTimeout(() => {
    isAnchored.value = true;
  }, 1800);

  return () => clearTimeout(timer);
});

const handleClose = () => {
  emit('close');
};

const completeGrounding = () => {
  if (!isAnchored.value) {
    errorMessage.value = 'Mesh node synchronization still in progress.';
    return;
  }
  emit('anchored');
  emit('close');
};
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 50;
}

.ground-modal-card {
  width: min(560px, 100%);
  background: rgba(8, 15, 25, 0.95);
  border: 1px solid rgba(125, 211, 252, 0.3);
  border-radius: 24px;
  padding: 2rem;
  box-shadow: 0 24px 48px rgba(2, 6, 23, 0.5);
  animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.panel-header {
  text-align: center;
  margin-bottom: 1.25rem;
}

.eyebrow {
  margin: 0 0 0.5rem;
  font-size: 0.7rem;
  letter-spacing: 0.32rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #67e8f9;
}

h2 {
  margin: 0;
  font-size: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #f8fafc;
}

.modal-subtitle {
  margin: 0.35rem 0 0;
  color: rgba(226, 247, 255, 0.7);
  font-size: 0.82rem;
  letter-spacing: 0.04em;
}

.grounding-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  margin: 1.25rem 0;
  padding: 0.6rem 1rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(251, 191, 36, 0.3);
  color: #fde047;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 700;
}

.grounding-status.anchored {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.7);
  color: #d1fae5;
}

.status-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #fbbf24;
  box-shadow: 0 0 12px rgba(251, 191, 36, 0.6);
}

.grounding-status.anchored .status-dot {
  background: #34d399;
  box-shadow: 0 0 12px rgba(52, 211, 153, 0.7);
}

.grounding-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(125, 211, 252, 0.15);
  border-radius: 16px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.metric-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
}

.metric-label {
  color: rgba(226, 247, 255, 0.65);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.metric-value {
  color: #67e8f9;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.cta-row {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1.25rem;
}

.secondary-button {
  border: 1px solid rgba(125, 211, 252, 0.3);
  background: transparent;
  color: #cbd5e1;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border-radius: 999px;
  padding: 0.8rem 1.25rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.secondary-button:hover {
  background: rgba(125, 211, 252, 0.08);
  color: #fff;
}

.primary-button {
  border: 1px solid rgba(34, 211, 238, 0.6);
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.75), rgba(8, 47, 73, 0.85));
  color: white;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border-radius: 999px;
  padding: 0.8rem 1.5rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.primary-button.active {
  box-shadow: 0 0 0 1px rgba(52, 211, 153, 0.46), 0 0 18px rgba(45, 212, 191, 0.4), 0 8px 24px rgba(34, 211, 238, 0.2);
}

.primary-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.primary-button:not(:disabled):hover {
  transform: translateY(-1px);
  filter: brightness(1.08);
  box-shadow: 0 8px 20px rgba(34, 211, 238, 0.2);
}

.message {
  margin-top: 0.75rem;
  text-align: center;
  font-size: 0.82rem;
}

.error-message {
  color: #fca5a5;
}
</style>