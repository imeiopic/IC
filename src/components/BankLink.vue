<template>
  <section class="bank-link-panel">
    <header class="panel-header">
      <p class="eyebrow">BANKING</p>
      <h3>LINKED ACCOUNTS</h3>
    </header>

    <div v-if="bankStore.isBankLinked" class="linked-banks-list">
      <div
        v-for="bank in bankStore.linkedBanks"
        :key="bank.id"
        class="bank-item"
      >
        <div class="bank-mark" aria-hidden="true">{{ bank.name.slice(0, 2).toUpperCase() }}</div>

        <div class="bank-copy">
          <div class="bank-name">{{ bank.name }}</div>
          <div class="bank-status">Status: {{ bank.status.toUpperCase() }}</div>
        </div>

        <button
          @click="handleRemove(bank.id)"
          class="remove-button"
          :disabled="bankStore.isBankLinkingInProgress"
        >
          {{ removingId === bank.id ? 'WAIT...' : 'REMOVE' }}
        </button>
      </div>
    </div>

    <div v-else class="empty-state">
      No bank accounts currently linked.
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useBankLinkingStore } from '../stores/bankLinking';

const bankStore = useBankLinkingStore();
const removingId = ref<string | null>(null);

const handleRemove = async (id: string) => {
  removingId.value = id;
  await bankStore.removeBankLink(id);
  removingId.value = null;
};
</script>

<style scoped>
.bank-link-panel {
  width: min(100%, 720px);
  margin: 0 auto;
  padding: 1.5rem;
  border-radius: 24px;
  background: rgba(7, 13, 23, 0.9);
  border: 1px solid rgba(103, 232, 249, 0.22);
  box-shadow: 0 18px 32px rgba(2, 6, 23, 0.36);
  color: #e0f2fe;
}

.panel-header {
  margin-bottom: 1.25rem;
}

.eyebrow {
  margin: 0 0 0.35rem;
  font-size: 0.7rem;
  letter-spacing: 0.22rem;
  text-transform: uppercase;
  color: #67e8f9;
  font-weight: 700;
}

h3 {
  margin: 0;
  font-size: 1.4rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.linked-banks-list {
  display: grid;
  gap: 0.9rem;
}

.bank-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.9rem;
  align-items: center;
  padding: 1rem 1rem;
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.64);
  border: 1px solid rgba(103, 232, 249, 0.18);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.bank-item:hover {
  border-color: rgba(103, 232, 249, 0.8);
  box-shadow: 0 0 0 1px rgba(103, 232, 249, 0.2);
  transform: translateY(-1px);
}

.bank-mark {
  display: grid;
  place-items: center;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.18), rgba(59, 130, 246, 0.18));
  border: 1px solid rgba(103, 232, 249, 0.32);
  color: #a5f3fc;
  font-size: 0.8rem;
  font-weight: 800;
}

.bank-copy {
  min-width: 0;
}

.bank-name {
  font-weight: 800;
  letter-spacing: 0.04em;
}

.bank-status {
  margin-top: 0.2rem;
  color: #86efac;
  font-size: 0.73rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.remove-button {
  border: 1px solid rgba(248, 113, 113, 0.5);
  background: rgba(127, 29, 29, 0.14);
  color: #fecaca;
  border-radius: 999px;
  padding: 0.6rem 0.9rem;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.2s ease;
}

.remove-button:hover {
  background: rgba(153, 27, 27, 0.28);
}

.remove-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.empty-state {
  padding: 1.25rem;
  text-align: center;
  border: 1px dashed rgba(148, 163, 184, 0.38);
  border-radius: 18px;
  color: rgba(224, 242, 254, 0.72);
}
</style>