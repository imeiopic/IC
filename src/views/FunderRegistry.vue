<template>
  <div class="registry-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer fluid class="registry-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative">
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="registry-shell" aria-label="Funder registration form">
        <section class="registry-card">
          <p class="registry-kicker">Funder registry</p>
          <h1>Join the Wall of Honor</h1>
          <p class="registry-intro">
            Add your contribution to the living ledger of founders backing the launch of VRE.
          </p>

          <form class="registry-form" @submit.prevent="submitRegistration">
            <div class="field-grid">
              <label class="field-block">
                <span>Donor name</span>
                <input v-model="form.name" type="text" placeholder="Name or fund" required />
              </label>

              <label class="field-block">
                <span>Amount donated</span>
                <input v-model.number="form.amount" type="number" min="1" step="1" required />
              </label>
            </div>

            <label class="field-block">
              <span>Profile photo</span>
              <input type="file" accept="image/*" @change="handlePhotoUpload" />
            </label>

            <div v-if="previewImage" class="preview-box">
              <img :src="previewImage" alt="Donor preview" />
            </div>

            <label class="field-block">
              <span>Brag</span>
              <textarea v-model="form.brag" rows="5" placeholder="I backed the launch because ..." required></textarea>
            </label>

            <div class="actions-row">
              <button type="button" class="secondary-submit" @click="goToWallOfHonor">View wall</button>
              <button type="submit" class="funding-submit">Add to Wall of Honor</button>
            </div>
          </form>
        </section>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';

const route = useRoute();
const router = useRouter();

interface HonorEntry {
  id: string;
  name: string;
  amount: number;
  brag: string;
  image?: string;
  createdAt: string;
}

const storageKey = 'iopic-wall-of-honor';
const form = ref({
  name: '',
  amount: 25000,
  brag: '',
});
const previewImage = ref('');

const normalizedAmount = computed(() => {
  const value = Number(form.value.amount);
  if (!Number.isFinite(value) || value <= 0) return 25000;
  return Math.round(value);
});

const readRegistry = (): HonorEntry[] => {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as HonorEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const handlePhotoUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    previewImage.value = typeof reader.result === 'string' ? reader.result : '';
  };
  reader.readAsDataURL(file);
};

const submitRegistration = () => {
  const name = form.value.name.trim();
  const brag = form.value.brag.trim();

  if (!name || !brag || !Number.isFinite(normalizedAmount.value) || normalizedAmount.value <= 0) {
    return;
  }

  const nextEntry: HonorEntry = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    name,
    amount: normalizedAmount.value,
    brag,
    image: previewImage.value || undefined,
    createdAt: new Date().toISOString(),
  };

  const registry = readRegistry();
  registry.unshift(nextEntry);
  window.localStorage.setItem(storageKey, JSON.stringify(registry));

  router.push('/wall-of-honor');
};

const goToWallOfHonor = () => {
  router.push('/wall-of-honor');
};

onMounted(() => {
  const routeName = typeof route.query.name === 'string' ? route.query.name : '';
  const routeAmount = Number(route.query.amount ?? 25000);

  if (routeName) {
    form.value.name = routeName;
  }

  if (Number.isFinite(routeAmount) && routeAmount > 0) {
    form.value.amount = routeAmount;
  }

  if (!form.value.brag) {
    form.value.brag = 'I backed the launch because the future should be sovereign, transparent, and built for everyone.';
  }
});
</script>

<style scoped>
.registry-page {
  min-height: 100vh;
}

.full-page-background {
  background-image:
    linear-gradient(rgba(2, 6, 23, 0.7), rgba(2, 6, 23, 0.72)),
    url('/images/entermesh.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  inset: 0;
  z-index: 0;
  filter: saturate(1.2) contrast(1.12);
}

.ambient-glow {
  z-index: 0;
  background:
    radial-gradient(circle at center, rgba(56, 189, 248, 0.24), transparent 32%),
    radial-gradient(circle at 30% 10%, rgba(34, 211, 238, 0.18), transparent 24%),
    linear-gradient(rgba(15, 23, 42, 0.2), rgba(15, 23, 42, 0.1));
}

.registry-substrate {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  padding-top: 1rem;
  overflow: hidden;
}

.registry-shell {
  position: relative;
  z-index: 1;
  width: min(100%, 840px);
  margin: 2rem auto 3rem;
  padding: 0 1rem;
}

.registry-card {
  border: 1px solid rgba(125, 211, 252, 0.24);
  background: rgba(15, 23, 42, 0.82);
  border-radius: 28px;
  padding: 1.5rem;
  box-shadow: 0 24px 70px rgba(8, 47, 73, 0.22);
}

.registry-kicker {
  margin: 0 0 0.55rem;
  color: #7dd3fc;
  font-size: 0.58rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.registry-card h1 {
  margin: 0;
  color: #f8fafc;
  font-size: clamp(2rem, 3vw, 3rem);
  letter-spacing: -0.05em;
}

.registry-intro {
  margin: 0.65rem 0 1.25rem;
  color: #dbeafe;
  line-height: 1.7;
}

.registry-form {
  display: grid;
  gap: 1rem;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.field-block {
  display: grid;
  gap: 0.45rem;
  color: #dbeafe;
}

.field-block span {
  color: #7dd3fc;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.field-block input,
.field-block textarea {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 14px;
  background: rgba(2, 6, 23, 0.55);
  color: #f8fafc;
  padding: 0.8rem 0.9rem;
  resize: vertical;
}

.field-block input:focus,
.field-block textarea:focus {
  outline: 2px solid rgba(125, 211, 252, 0.36);
  border-color: rgba(125, 211, 252, 0.6);
}

.preview-box {
  display: flex;
  justify-content: center;
  padding: 0.75rem;
  border: 1px solid rgba(125, 211, 252, 0.18);
  border-radius: 18px;
  background: rgba(2, 6, 23, 0.4);
}

.preview-box img {
  display: block;
  width: min(100%, 220px);
  max-height: 220px;
  object-fit: cover;
  border-radius: 14px;
}

.actions-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.7rem;
  margin-top: 0.5rem;
}

.secondary-submit,
.funding-submit {
  border: 1px solid rgba(125, 211, 252, 0.24);
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 150ms ease, border-color 150ms ease;
}

.secondary-submit {
  background: rgba(15, 23, 42, 0.72);
  color: #dbeafe;
}

.funding-submit {
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(34, 211, 238, 0.14));
  color: #f8fafc;
}

.secondary-submit:hover,
.funding-submit:hover,
.secondary-submit:focus-visible,
.funding-submit:focus-visible {
  transform: translateY(-1px);
  border-color: rgba(125, 211, 252, 0.64);
  outline: none;
}
</style>
