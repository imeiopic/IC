<template>
  <div class="wall-page">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer fluid class="wall-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative">
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="wall-shell" aria-label="Wall of Honor">
        <header class="wall-header">
          <p class="wall-kicker">Wall of Honor</p>
          <h1>Founders backing the launch</h1>
          <p class="wall-intro">
            Every contribution strengthens the sovereign launch of the Virtual Real Earth mesh.
          </p>
        </header>

        <div v-if="entries.length" class="wall-grid">
          <article v-for="entry in entries" :key="entry.id" class="honor-card">
            <div class="honor-visual">
              <img v-if="entry.image" :src="entry.image" :alt="`${entry.name} donor portrait`" />
              <div v-else class="honor-avatar">{{ getInitials(entry.name) }}</div>
            </div>

            <div class="honor-content">
              <div class="honor-row">
                <h2>{{ entry.name }}</h2>
                <span class="donation-badge">{{ formatUsd(entry.amount) }}</span>
              </div>
              <p class="honor-tag">Launch donor</p>
              <p class="honor-brag">“{{ entry.brag }}”</p>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <p>No donors have been registered yet.</p>
          <button type="button" class="funding-submit" @click="goToRegistration">Become the first donor</button>
        </div>
      </main>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';

interface HonorEntry {
  id: string;
  name: string;
  amount: number;
  brag: string;
  image?: string;
  createdAt: string;
}

const entries = ref<HonorEntry[]>([]);
const router = useRouter();
const storageKey = 'iopic-wall-of-honor';

const formatUsd = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}).format(value);

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'IO';
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('');
};

const readEntries = () => {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as HonorEntry[];
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((entry) => typeof entry?.name === 'string' && typeof entry?.brag === 'string')
      .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0));
  } catch {
    return [];
  }
};

const goToRegistration = () => {
  router.push('/funder-registry');
};

onMounted(() => {
  entries.value = readEntries();
});
</script>

<style scoped>
.wall-page {
  min-height: 100vh;
}

.full-page-background {
  background-image:
    linear-gradient(rgba(2, 6, 23, 0.68), rgba(2, 6, 23, 0.72)),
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
    radial-gradient(circle at center, rgba(56, 189, 248, 0.22), transparent 32%),
    radial-gradient(circle at 25% 10%, rgba(34, 211, 238, 0.16), transparent 24%),
    linear-gradient(rgba(15, 23, 42, 0.18), rgba(15, 23, 42, 0.08));
}

.wall-substrate {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  padding-top: 1rem;
}

.wall-shell {
  position: relative;
  z-index: 1;
  width: min(100%, 1100px);
  margin: 2rem auto 3rem;
  padding: 0 1rem;
}

.wall-header {
  margin-bottom: 1.5rem;
}

.wall-kicker {
  margin: 0 0 0.5rem;
  color: #7dd3fc;
  font-size: 0.58rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.wall-header h1 {
  margin: 0;
  color: #f8fafc;
  font-size: clamp(2rem, 3vw, 3.25rem);
  letter-spacing: -0.05em;
}

.wall-intro {
  margin: 0.75rem 0 0;
  max-width: 720px;
  color: #dbeafe;
  line-height: 1.7;
}

.wall-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}

.honor-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 100%;
  border: 1px solid rgba(125, 211, 252, 0.2);
  border-radius: 22px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.8), rgba(2, 6, 23, 0.72));
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.28);
}

.honor-visual {
  position: relative;
  min-height: 220px;
  background: rgba(2, 6, 23, 0.7);
}

.honor-visual img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.honor-avatar {
  display: grid;
  place-items: center;
  width: 100%;
  height: 220px;
  color: #f8fafc;
  font-size: 2.25rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  background: linear-gradient(135deg, rgba(14, 116, 144, 0.75), rgba(59, 130, 246, 0.5));
}

.honor-content {
  display: grid;
  gap: 0.5rem;
  padding: 1rem 1rem 1.2rem;
}

.honor-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.honor-card h2 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.25rem;
  letter-spacing: -0.04em;
}

.donation-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.14);
  border: 1px solid rgba(125, 211, 252, 0.2);
  color: #7dd3fc;
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  white-space: nowrap;
}

.honor-tag {
  margin: 0;
  color: #7dd3fc;
  font-size: 0.56rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.honor-brag {
  margin: 0;
  color: #dbeafe;
  line-height: 1.7;
}

.empty-state {
  display: grid;
  place-items: center;
  gap: 1rem;
  min-height: 280px;
  border: 1px dashed rgba(125, 211, 252, 0.32);
  border-radius: 24px;
  background: rgba(15, 23, 42, 0.62);
  color: #dbeafe;
  text-align: center;
}

.empty-state p {
  margin: 0;
  font-size: 1.1rem;
}

.funding-submit {
  border: 1px solid rgba(125, 211, 252, 0.24);
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(34, 211, 238, 0.14));
  color: #f8fafc;
  padding: 0.8rem 1.2rem;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}
</style>
