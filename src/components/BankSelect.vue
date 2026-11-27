<template>
  <section class="bank-discovery-substrate">
    <header class="panel-header">
      <p class="eyebrow">BANKING</p>
      <label class="logic-label">1010_EQUITY // SELECT LOCAL GROUNDING</label>
    </header>

    <div v-if="loading" class="discovery-status">
      Sighting local branches in the mesh...
    </div>

    <div v-else class="bank-grid">
      <button
        v-for="bank in filteredBanks"
        :key="bank.id"
        type="button"
        class="bank-node-card"
        :class="{ selected: selectedBank?.id === bank.id }"
        @click="selectBank(bank)"
      >
        <div class="bank-info">
          <span class="bank-name">{{ bank.name }}</span>
          <span class="bank-address">{{ bank.tag }}</span>
        </div>
        <span class="grounding-indicator" aria-hidden="true"></span>
      </button>
    </div>

    <button
      v-if="selectedBank"
      type="button"
      @click="initializeBankLink"
      class="handshake-btn"
    >
      LINK SELECTED BANK
    </button>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { auth } from '@/firebase';
import { useBankLinkingStore } from '@/stores/bankLinking';

const bankLinkingStore = useBankLinkingStore();
const loading = ref(false);
const searchTerm = ref('');
const selectedBank = ref(null);

const localBanks = ref([
  { id: 'chase', name: 'Chase', tag: 'National bank' },
  { id: 'bofa', name: 'Bank of America', tag: 'National bank' },
  { id: 'wells', name: 'Wells Fargo', tag: 'National bank' },
  { id: 'citi', name: 'Citi', tag: 'National bank' },
  { id: 'navy_federal', name: 'Navy Federal', tag: 'Credit union' },
  { id: 'pnc', name: 'PNC', tag: 'Regional bank' },
]);

const filteredBanks = computed(() => {
  const query = searchTerm.value.trim().toLowerCase();
  if (!query) return localBanks.value;
  return localBanks.value.filter((bank) => bank.name.toLowerCase().includes(query));
});

const selectBank = (bank) => {
  selectedBank.value = bank;
};

const initializeBankLink = async () => {
  if (!selectedBank.value) return;

  const userId = auth.currentUser?.uid ?? localStorage.getItem('lastUserId') ?? undefined;
  if (!userId) {
    bankLinkingStore.setBankLinkingError('You must be signed in before linking a bank.');
    return;
  }

  await bankLinkingStore.initiateBankLink({
    id: selectedBank.value.id,
    name: selectedBank.value.name,
  }, userId);
};
</script>

<style scoped>
.bank-discovery-substrate {
  width: min(100%, 780px);
  padding: 1.5rem;
  border-radius: 24px;
  background: rgba(7, 13, 23, 0.9);
  border: 1px solid rgba(103, 232, 249, 0.22);
  box-shadow: 0 18px 32px rgba(2, 6, 23, 0.36);
  color: #e0f2fe;
}

.panel-header {
  margin-bottom: 1rem;
}

.eyebrow {
  margin: 0 0 0.4rem;
  font-size: 0.7rem;
  letter-spacing: 0.26rem;
  text-transform: uppercase;
  color: #7dd3fc;
  font-weight: 700;
}

.logic-label {
  display: block;
  font-size: 0.8rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #e0f2fe;
}

.discovery-status {
  color: rgba(224, 242, 254, 0.8);
  padding: 0.9rem 0;
}

.bank-grid {
  display: grid;
  gap: 0.8rem;
}

.bank-node-card {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(125, 211, 252, 0.18);
  padding: 1rem 1rem;
  border-radius: 16px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-align: left;
  color: inherit;
}

.bank-node-card.selected {
  border-color: rgba(103, 232, 249, 0.8);
  box-shadow: 0 0 0 1px rgba(103, 232, 249, 0.2);
}

.bank-name {
  display: block;
  font-weight: 800;
  margin-bottom: 0.2rem;
}

.bank-address {
  display: block;
  color: rgba(224, 242, 254, 0.7);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.grounding-indicator {
  width: 12px;
  height: 12px;
  background: rgba(148, 163, 184, 0.45);
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgba(148, 163, 184, 0.12);
}

.selected .grounding-indicator {
  background: #67e8f9;
  box-shadow: 0 0 0 3px rgba(103, 232, 249, 0.18), 0 0 12px rgba(103, 232, 249, 0.5);
}

.handshake-btn {
  width: 100%;
  margin-top: 1rem;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #67e8f9, #22d3ee);
  color: #02121a;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 1rem;
  cursor: pointer;
}
</style>