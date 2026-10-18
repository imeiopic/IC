 <script setup lang="ts">
import { computed, ref } from 'vue';
import { useBankLinkingStore } from '@/stores/bankLinking';
import { useAuth } from '@/composables/useAuth';

const bankStore = useBankLinkingStore();
const { user } = useAuth();

const isLinking = ref<string | null>(null);
const banks = [
  { id: 'chase', name: 'Chase' },
  { id: 'bofa', name: 'Bank of America' },
  { id: 'wells', name: 'Wells Fargo' },
  { id: 'pnc', name: 'PNC' },
  { id: 'navy_federal', name: 'Navy Federal' },
];

const connectionState = computed(() => {
  if (!user.value) return 'AUTH_REQUIRED';
  if (bankStore.isBankLinkingInProgress) return 'LINKING';
  if (bankStore.isBankLinked) return 'SECURED';
  return 'DISCONNECTED';
});

const statusColor = computed(() => ({
  'text-red-500': connectionState.value === 'AUTH_REQUIRED' || connectionState.value === 'DISCONNECTED',
  'text-amber-500': connectionState.value === 'LINKING',
  'text-emerald-500': connectionState.value === 'SECURED',
}));

const initiateBankLink = async (bank: { id: string; name: string }) => {
  if (!user.value || bankStore.isBankLinkingInProgress) return;

  isLinking.value = bank.id;
  try {
    const linkBank =
      typeof bankStore.initiateStripeFinancialLink === 'function'
        ? (bankDetails: { id: string; name: string }) =>
            bankStore.initiateStripeFinancialLink(user.value!.uid, bankDetails)
        : (bankDetails: { id: string; name: string }) => bankStore.initiateBankLink(bankDetails);

    await linkBank(bank);
  } finally {
    isLinking.value = null;
  }
};

const removeBankLink = async (bankId: string) => {
  if (bankStore.isBankLinkingInProgress) return;
  await bankStore.removeBankLink(bankId);
};
</script>

<template>
  <div class="bank-link-substrate">
    <div class="flex justify-between items-center mb-6">
      <h3 class="text-white font-black tracking-tighter">FINANCIAL_LEDGER_ANCHOR</h3>
      <span class="font-mono text-[10px]" :class="statusColor">
        STATUS: {{ connectionState }}
      </span>
    </div>

<div class="rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950/80 p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_20px_60px_rgba(0,0,0,0.35)]">
        <p class="mb-4 text-xs font-mono uppercase tracking-[0.25em] text-zinc-400">
        Secure a bank connection to ground your asset flow into the mesh and keep your ledger synchronized.
      </p>

      <div v-if="!user" class="mb-4 rounded border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300">
        Sign in to begin the secure bank-linking handshake and ground your assets.
      </div>

      <div v-if="bankStore.bankLinkingError" class="mb-4 rounded border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
        {{ bankStore.bankLinkingError }}
      </div>
      <div v-else-if="bankStore.bankLinkingSuccess" class="mb-4 rounded border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300">
        {{ bankStore.bankLinkingSuccess }}
      </div>

      <div class="grid gap-2 mb-4">
        <button
          v-for="bank in banks"
          :key="bank.id"
          :data-testid="`link-${bank.id}`"
          @click="initiateBankLink(bank)"
          :disabled="!user || bankStore.isBankLinkingInProgress"
          class="group flex w-full items-center justify-between rounded-xl border border-cyan-500/40 bg-cyan-900/20 px-3 py-2.5 text-left text-sm font-medium text-cyan-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-cyan-500 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>{{ isLinking === bank.id ? 'ESTABLISHING_HANDSHAKE...' : `LINK ${bank.name.toUpperCase()}` }}</span>
          <span
            class="rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] transition-all"
            :class="bankStore.isBankLinked && bankStore.linkedBanks.some((linkedBank) => linkedBank.id === bank.id)
              ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300'
              : 'border-cyan-400/40 bg-black/20 text-cyan-200 group-hover:bg-black/40'"
          >
            {{ bankStore.isBankLinked && bankStore.linkedBanks.some((linkedBank) => linkedBank.id === bank.id) ? 'LINKED' : 'NEW' }}
          </span>
        </button>
      </div>

      <div v-if="bankStore.isBankLinked" class="space-y-2">
        <div
          v-for="bank in bankStore.linkedBanks"
          :key="bank.id"
          class="flex items-center justify-between rounded-xl border border-zinc-700 bg-black/30 px-3 py-2.5"
        >
          <div class="flex items-center gap-2">
            <span class="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(74,222,128,0.8)] transition-all duration-300 animate-pulse"></span>
            <div>
              <p class="text-sm font-semibold text-white">{{ bank.name }}</p>
              <p class="text-[10px] uppercase tracking-[0.2em] text-zinc-500">{{ bank.status }}</p>
            </div>
          </div>
          <button
            :data-testid="`remove-${bank.id}`"
            @click="removeBankLink(bank.id)"
            :disabled="!user || bankStore.isBankLinkingInProgress"
            class="rounded-lg border border-red-500/40 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-red-300 transition-all hover:bg-red-500 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            REMOVE
          </button>
        </div>
      </div>
      <p v-else class="text-center text-xs uppercase tracking-[0.2em] text-zinc-500">
        No linked accounts yet. Choose a bank above to begin grounding your assets into the mesh.
      </p>
    </div>
  </div>
</template>

<style scoped>
.bank-link-substrate {
  border: 1px solid rgba(39, 39, 42, 1);
  background-color: #09090b;
  padding: 1.5rem;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
  transition: all 0.3s ease;
}

.bank-link-substrate:hover {
  transform: translateY(-1px);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.25);
}
</style>