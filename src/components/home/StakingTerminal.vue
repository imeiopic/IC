<template>
  <div class="staking-terminal-section mt-4 p-3 border border-zinc-700 rounded-lg bg-zinc-950">
    <p class="extra-tiny text-zinc-500 italic mb-3 uppercase">Initialization Stake Tiers</p>

    <div class="tier-grid">
      <div v-for="tier in tiers" :key="tier.id" class="tier-card mb-3 p-3 border-top" :style="{ borderTop: '4px solid ' + tier.color }">
        <h3 class="text-white tiny font-bold">{{ tier.label }}</h3>
        <p class="text-zinc-400 extra-tiny mb-2">{{ tier.description }}</p>
        <button class="btn btn-outline-info w-100 py-2 extra-tiny font-black italic shadow-info" @click="router.push('/onboarding')">
          Ground {{ tier.amount }} IO$
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

interface StakeTier {
  id: string;
  label: string;
  amount: string | number;
  color: string;
  description: string;
}

const tiers = ref<StakeTier[]>([
  { id: 'seed', label: 'Seed Node', amount: '5', color: '#67e8f9', description: 'Local grounding for small sovereign nodes.' },
  { id: 'core', label: 'Core Node', amount: '25', color: '#a78bfa', description: 'Expanded mesh participation with stronger local anchors.' },
  { id: 'planetary', label: 'Planetary Node', amount: '100', color: '#34d399', description: 'Full-world fidelity and longer-term mesh alignment.' },
]);
</script>
