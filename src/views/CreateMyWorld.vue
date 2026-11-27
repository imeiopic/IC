<template>
  <div class="create-my-world-shell">
    <div class="flow-header" aria-label="Creating My World flow">
      <p class="eyebrow">IOPIC.WORLD &bull; VIRTUAL REAL EARTH</p>
      <h1>JOIN THE VRE</h1>
      <p class="flow-subtitle">Establish your sovereign identity on iopic.world before entering the operating layer.</p>
      <div class="step-indicator" aria-label="Join flow progress">
        <span :class="{ active: currentStep === 'face' }">Name &amp; Face</span>
        <span :class="{ active: currentStep === 'grounding' }">Grounding</span>
      </div>
    </div>

    <div v-if="currentStep === 'face'" class="panel-card">
      <div class="panel-header">
        <p class="eyebrow">{{ isFallbackActive ? '2FA FALLBACK' : 'BIOFACE CAPTURE' }}</p>
        <h2>{{ isFallbackActive ? 'Fallback verification required' : 'Confirm your world identity' }}</h2>
      </div>

      <div class="identity-status" :class="{ ready: isIdentityReady }">
        <span class="status-dot" aria-hidden="true"></span>
        {{ isIdentityReady ? 'Identity ready' : isFallbackActive ? 'Fallback verification required' : 'Identity pending' }}
      </div>

      <label class="name-field" for="world-name-input">
        <span>World name</span>
        <input
          id="world-name-input"
          v-model.trim="fullName"
          type="text"
          maxlength="40"
          placeholder="Aster Stone"
          autocomplete="name"
          @input="nameError = ''; syncWorldIdentity()"
        />
      </label>

      <div v-if="!isFallbackActive" class="capture-panel">
        <BioFaceCapture
          :user-name="fullName || 'User'"
          heading="Biometric face capture"
          capture-label="Capture BioFace"
          @image-captured="handleFaceCaptured"
          @upload-request="handleFaceUpload"
          @error="handleFaceError"
        />
      </div>

      <div v-else class="fallback-panel">
        <p class="fallback-copy">
          Repeated biometric failures triggered the 2-factor fallback gate. Enter both checks to unlock the session token.
        </p>

        <label class="fallback-field" for="totp-code-input">
          <span>Authenticator code</span>
          <input
            id="totp-code-input"
            v-model.trim="totpCode"
            type="text"
            inputmode="numeric"
            maxlength="6"
            placeholder="123456"
            autocomplete="one-time-code"
            pattern="[0-9]{6}"
            @input="fallbackError = ''"
          />
        </label>

        <label class="fallback-field" for="recovery-code-input">
          <span>Recovery key</span>
          <input
            id="recovery-code-input"
            v-model.trim="recoveryCode"
            type="text"
            maxlength="20"
            placeholder="ABCD-1234-EF56"
            autocomplete="off"
            pattern="[A-Z0-9-]{8,20}"
            @input="fallbackError = ''"
          />
        </label>

        <button
          class="primary-button fallback-button"
          type="button"
          :disabled="!canProceedWithFallback"
          @click="proceedWithFallback"
        >
          Proceed to workaround
        </button>
      </div>

      <div v-if="nameError" class="message error-message">{{ nameError }}</div>
      <div v-if="captureError" class="message error-message">{{ captureError }}</div>
      <div v-if="fallbackError" class="message error-message">{{ fallbackError }}</div>
      <div v-if="fallbackReady && isFallbackActive" class="message success-message">Fallback checks verified.</div>

      <div class="cta-row">
        <button
          class="primary-button"
          :class="{ active: isIdentityReady }"
          type="button"
          :disabled="!isIdentityReady"
          @click="goToGrounding"
        >
          Continue to grounding
        </button>
      </div>
    </div>

    <GroundModal v-else @close="goHome" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import BioFaceCapture from '@/components/BioFaceCapture.vue';
import GroundModal from '@/components/GroundModal.vue';
import { persistWorldIdentityState, readWorldIdentityState } from '@/utils/worldIdentity';

type FlowStep = 'face' | 'grounding';

const router = useRouter();
const currentStep = ref<FlowStep>('face');
const fullName = ref('');
const isFaceReady = ref(false);
const bioFailCount = ref(0);
const totpCode = ref('');
const recoveryCode = ref('');
const fallbackReady = ref(false);
const fallbackError = ref('');
const captureError = ref('');
const nameError = ref('');
const isFallbackActive = computed(() => bioFailCount.value >= 3);
const canProceedWithFallback = computed(() => {
  const validTotp = /^\d{6}$/.test(totpCode.value.trim());
  const validRecovery = /^[A-Z0-9-]{8,20}$/i.test(recoveryCode.value.trim());
  return validTotp && validRecovery;
});
const isIdentityReady = computed(() => {
  if (isFallbackActive.value) {
    return Boolean(fullName.value.trim()) && fallbackReady.value;
  }

  return Boolean(fullName.value.trim()) && isFaceReady.value;
});

const syncWorldIdentity = (nextFaceReady = isFaceReady.value, nextStep = currentStep.value) => {
  persistWorldIdentityState({
    fullName: fullName.value.trim(),
    faceReady: nextFaceReady,
    flowStep: nextStep,
  });
};

const hydrateWorldIdentity = () => {
  const savedIdentity = readWorldIdentityState();
  if (!savedIdentity) {
    return;
  }

  fullName.value = savedIdentity.fullName;
  isFaceReady.value = savedIdentity.faceReady;
  currentStep.value = savedIdentity.flowStep === 'grounding' && savedIdentity.faceReady ? 'grounding' : 'face';
};

const goHome = () => {
  router.push({ name: 'home' });
};

const handleFaceCaptured = (_imageData?: string) => {
  bioFailCount.value = 0;
  fallbackReady.value = false;
  isFaceReady.value = true;
  captureError.value = '';
  syncWorldIdentity(true);
};

const handleFaceUpload = () => {
  bioFailCount.value = 0;
  fallbackReady.value = false;
  isFaceReady.value = true;
  captureError.value = '';
  syncWorldIdentity(true);
};

const handleFaceError = (message: string) => {
  bioFailCount.value += 1;
  console.log('[CreateMyWorld] biometric failure count:', bioFailCount.value);
  captureError.value = isFallbackActive.value
    ? 'Biometric verification failed repeatedly. 2-factor fallback is now required.'
    : `${message} (${bioFailCount.value}/3 failed attempts)`;
  isFaceReady.value = false;
  fallbackReady.value = false;
  syncWorldIdentity(false);
};

const proceedWithFallback = () => {
  if (!canProceedWithFallback.value) {
    fallbackError.value = 'Enter a valid 6-digit authenticator code and a valid recovery key.';
    return;
  }

  fallbackReady.value = true;
  fallbackError.value = '';
  captureError.value = '';
  isFaceReady.value = false;
  syncWorldIdentity(false);
};

const goToGrounding = () => {
  const trimmedName = fullName.value.trim();

  if (!trimmedName) {
    nameError.value = 'Please enter your world name before continuing.';
    return;
  }

  nameError.value = '';

  if (isFallbackActive.value && !fallbackReady.value) {
    fallbackError.value = 'Complete the 2-factor fallback before continuing.';
    return;
  }

  if (!isFallbackActive.value && !isFaceReady.value) {
    captureError.value = 'Please capture a face before continuing.';
    return;
  }

  currentStep.value = 'grounding';
  syncWorldIdentity(true, 'grounding');
};

onMounted(() => {
  hydrateWorldIdentity();
});
</script>

<style scoped>
.create-my-world-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 2rem 1rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.12), transparent 26%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(15, 23, 42, 1));
  color: #e2f7ff;
}

.flow-header {
  width: min(640px, 100%);
  text-align: center;
}

.eyebrow {
  margin: 0 0 0.5rem;
  font-size: 0.7rem;
  letter-spacing: 0.32rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #67e8f9;
}

h1 {
  margin: 0;
  font-size: clamp(2.15rem, 5vw, 3.5rem);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 900;
}

.flow-subtitle {
  margin: 0.5rem 0 0;
  color: rgba(226, 247, 255, 0.75);
  font-size: 0.85rem;
  letter-spacing: 0.05em;
}

.step-indicator {
  margin-top: 1rem;
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.step-indicator span {
  border: 1px solid rgba(103, 232, 249, 0.25);
  border-radius: 999px;
  padding: 0.4rem 0.8rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(226, 247, 255, 0.7);
  background: rgba(15, 23, 42, 0.45);
}

.step-indicator span.active {
  border-color: rgba(103, 232, 249, 0.9);
  background: rgba(34, 211, 238, 0.12);
  color: #e0f2fe;
}

.panel-card {
  width: min(560px, 100%);
  background: rgba(8, 15, 25, 0.85);
  border: 1px solid rgba(125, 211, 252, 0.24);
  border-radius: 24px;
  padding: 1.5rem;
  box-shadow: 0 16px 32px rgba(2, 6, 23, 0.32);
}

.panel-header {
  text-align: center;
  margin-bottom: 1rem;
}

.panel-header h2 {
  margin: 0;
  font-size: 1.5rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.identity-status {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0 0 1rem;
  padding: 0.45rem 0.8rem;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.25);
  color: #cbd5e1;
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 700;
}

.identity-status.ready {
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

.identity-status.ready .status-dot {
  background: #34d399;
  box-shadow: 0 0 12px rgba(52, 211, 153, 0.7);
}

.name-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.name-field span {
  color: #dbeafe;
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  font-weight: 700;
}

.name-field input {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.28);
  background: rgba(15, 23, 42, 0.8);
  border-radius: 12px;
  color: #f8fafc;
  padding: 0.85rem 0.95rem;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.name-field input:focus {
  border-color: rgba(103, 232, 249, 0.9);
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.1);
}

.cta-row {
  display: flex;
  justify-content: center;
  margin-top: 1.25rem;
}

.primary-button {
  border: 1px solid rgba(34, 211, 238, 0.6);
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.75), rgba(8, 47, 73, 0.85));
  color: white;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border-radius: 999px;
  padding: 0.85rem 1.5rem;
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

.capture-panel {
  margin-top: 1rem;
}

.fallback-panel {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1rem;
  border-radius: 18px;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.72);
}

.fallback-copy {
  margin: 0;
  color: rgba(224, 242, 254, 0.8);
  line-height: 1.6;
}

.fallback-field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.fallback-field span {
  color: #dbeafe;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 700;
}

.fallback-field input {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.28);
  background: rgba(2, 6, 23, 0.7);
  border-radius: 12px;
  color: #f8fafc;
  padding: 0.85rem 0.95rem;
  font-size: 1rem;
  outline: none;
}

.fallback-field input:focus {
  border-color: rgba(103, 232, 249, 0.9);
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.1);
}

.fallback-button {
  width: 100%;
}

.message {
  margin-top: 1rem;
  text-align: center;
  font-size: 0.82rem;
}

.error-message {
  color: #fca5a5;
}

.success-message {
  color: #bbf7d0;
}
</style>