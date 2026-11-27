<template>
  <div class="funding-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer
      fluid
      class="funding-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative"
    >
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="funding-shell" aria-label="IOWB funding center">
        <section class="funding-card">
          <p class="eyebrow">IOWB funding center</p>
          <h1>Register a funding commitment</h1>
          <p class="intro">
            Capture sovereign donor or institutional capital deployment for healthcare, welfare,
            logistics, or ecological repair under the IOWB framework.
          </p>

          <form class="funding-form" @submit.prevent="submitFunding">
            <div class="field-grid">
              <label class="field-block">
                <span>Donor / fund name</span>
                <input v-model="form.donorName" type="text" placeholder="Example: Global Health Trust" required />
              </label>

              <label class="field-block">
                <span>Entity type</span>
                <select v-model="form.entityType">
                  <option>Foundation</option>
                  <option>Government</option>
                  <option>NGO</option>
                  <option>Private Investor</option>
                  <option>Development Bank</option>
                </select>
              </label>
            </div>

            <div class="field-grid">
              <label class="field-block">
                <span>Origin country</span>
                <input v-model="form.country" type="text" placeholder="United States" required />
              </label>

              <label class="field-block">
                <span>Recipient country</span>
                <input v-model="form.recipientCountry" type="text" placeholder="Kenya" required />
              </label>
            </div>

            <div class="field-grid">
              <label class="field-block">
                <span>Funding amount (USD)</span>
                <input v-model.number="form.amount" type="number" min="1000" step="1000" required />
              </label>

              <label class="field-block">
                <span>Sector</span>
                <select v-model="form.sector">
                  <option>Healthcare</option>
                  <option>Welfare</option>
                  <option>Logistics</option>
                  <option>Ecological Restoration</option>
                </select>
              </label>
            </div>

            <div class="field-grid">
              <label class="field-block">
                <span>Commitment status</span>
                <select v-model="form.status">
                  <option>Planned</option>
                  <option>Active</option>
                  <option>Monitoring</option>
                  <option>Completed</option>
                </select>
              </label>
            </div>

            <label class="field-block">
              <span>Purpose summary</span>
              <textarea v-model="form.summary" rows="5" placeholder="Describe the intended use of this funding." required />
            </label>

            <div class="actions-row">
              <button type="button" class="secondary-button" @click="goToDashboard">Dashboard</button>
              <button type="submit" class="primary-button">Submit commitment</button>
            </div>

            <p v-if="statusMessage" class="status-message" :class="{ error: isError }">
              {{ statusMessage }}
            </p>
          </form>
        </section>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import { useIOWB } from '@/composables/useIOWB';

const router = useRouter();
const { createFundingRecord } = useIOWB();

const form = ref({
  donorName: '',
  entityType: 'Foundation',
  country: '',
  recipientCountry: '',
  amount: 100000,
  sector: 'Healthcare',
  status: 'Active',
  summary: '',
});

const statusMessage = ref('');
const isError = ref(false);

const submitFunding = async () => {
  try {
    await createFundingRecord({
      donorName: form.value.donorName,
      entityType: form.value.entityType,
      country: form.value.country,
      amount: form.value.amount,
      sector: form.value.sector as any,
      status: form.value.status as any,
      recipientCountry: form.value.recipientCountry,
      summary: form.value.summary,
    });

    statusMessage.value = 'Funding commitment saved to the IOWB ledger.';
    isError.value = false;
    form.value = {
      donorName: '',
      entityType: 'Foundation',
      country: '',
      recipientCountry: '',
      amount: 100000,
      sector: 'Healthcare',
      status: 'Active',
      summary: '',
    };

    setTimeout(() => router.push('/iowb-dashboard'), 600);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save the funding record.';
    statusMessage.value = message;
    isError.value = true;
  }
};

const goToDashboard = () => router.push('/iowb-dashboard');
</script>

<style scoped>
.funding-page {
  min-height: 100vh;
  background: #020617;
  color: #f8fafc;
}

.funding-substrate {
  position: relative;
  overflow: hidden;
}

.full-page-background,
.ambient-glow {
  pointer-events: none;
}

.full-page-background {
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.12), transparent 38%),
    radial-gradient(circle at bottom right, rgba(168, 85, 247, 0.12), transparent 28%),
    rgba(2, 6, 23, 0.94);
}

.ambient-glow {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08), rgba(15, 118, 110, 0.02), rgba(168, 85, 247, 0.04));
}

.funding-shell {
  position: relative;
  z-index: 1;
  width: min(980px, calc(100vw - 2rem));
  padding: 2rem 0 4rem;
}

.funding-card {
  position: relative;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(15, 23, 42, 0.72);
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.28);
  border-radius: 1.7rem;
  padding: 2rem;
  overflow: hidden;
}

.funding-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(125, 211, 252, 0.08), transparent 38%, rgba(168, 85, 247, 0.08));
  pointer-events: none;
}

.eyebrow {
  display: inline-block;
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.funding-card h1 {
  margin: 0.7rem 0 0.3rem;
  font-size: clamp(2.2rem, 6vw, 3.6rem);
  letter-spacing: -0.05em;
  font-weight: 900;
}

.intro {
  max-width: 760px;
  color: #dbeafe;
  line-height: 1.7;
}

.funding-form {
  margin-top: 1.5rem;
  display: grid;
  gap: 1rem;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field-block {
  display: grid;
  gap: 0.45rem;
  color: #dfe7f5;
}

.field-block span {
  font-size: 0.74rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #93c5fd;
}

.field-block input,
.field-block select,
.field-block textarea {
  width: 100%;
  border-radius: 0.85rem;
  border: 1px solid rgba(125, 211, 252, 0.2);
  background: rgba(15, 23, 42, 0.7);
  color: #f8fafc;
  padding: 0.9rem 1rem;
  font: inherit;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.field-block input:focus,
.field-block select:focus,
.field-block textarea:focus {
  outline: none;
  border-color: rgba(125, 211, 252, 0.55);
  box-shadow: 0 0 0 3px rgba(125, 211, 252, 0.12);
}

.field-block textarea {
  resize: vertical;
  min-height: 120px;
}

.actions-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.8rem;
  margin-top: 0.5rem;
}

.primary-button,
.secondary-button {
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  font: inherit;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.primary-button {
  color: #020617;
  background: linear-gradient(135deg, #7dd3fc, #a78bfa, #c4b5fd);
  box-shadow: 0 12px 24px rgba(125, 211, 252, 0.25);
}

.secondary-button {
  color: #e2e8f0;
  background: rgba(15, 23, 42, 0.8);
  border-color: rgba(125, 211, 252, 0.28);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.03);
}

.primary-button:hover,
.secondary-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 16px 30px rgba(14, 165, 233, 0.18);
}

.status-message {
  margin: 0.4rem 0 0;
  color: #86efac;
}

.status-message.error {
  color: #fca5a5;
}

@media (max-width: 820px) {
  .funding-shell {
    width: min(94vw, 680px);
    padding-top: 1rem;
  }

  .field-grid {
    grid-template-columns: 1fr;
  }

  .funding-card {
    padding: 1.25rem 1rem;
  }
}
</style>
