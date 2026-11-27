<template>
  <button
    type="button"
    class="mail-alias-card"
    :class="{ active: isActive }"
    @click="$emit('select', account.address)"
  >
    <div class="mail-header">
      <span class="mail-dot" :style="{ background: account.accent }"></span>
      <span class="mail-name">{{ account.name }}</span>
      <span class="mail-status">{{ account.status }}</span>
    </div>

    <div class="mail-address">{{ account.address }}</div>
    <div class="mail-alias">Alias: {{ account.alias }}</div>

    <div class="mail-footer">
      <span>{{ account.description }}</span>
      <strong v-if="account.unread > 0">{{ account.unread }}</strong>
    </div>
  </button>
</template>

<script setup lang="ts">
interface MailAccount {
  name: string;
  address: string;
  alias: string;
  status: string;
  unread: number;
  description: string;
  accent: string;
}

defineProps<{
  account: MailAccount;
  isActive: boolean;
}>();

defineEmits<{
  (event: 'select', address: string): void;
}>();
</script>

<style scoped>
.mail-alias-card {
  width: 100%;
  display: grid;
  gap: 0.65rem;
  padding: 1rem;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.82);
  border: 1px solid rgba(103, 232, 249, 0.18);
  text-align: left;
  color: #e0f2fe;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.mail-alias-card:hover {
  transform: translateY(-1px);
  border-color: rgba(103, 232, 249, 0.34);
}

.mail-alias-card.active {
  border-color: rgba(34, 211, 238, 0.5);
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.2);
  background: linear-gradient(180deg, rgba(8, 15, 25, 0.96), rgba(12, 28, 42, 0.94));
}

.mail-header,
.mail-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}

.mail-name {
  flex: 1;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #f8fdff;
}

.mail-status {
  font-size: 0.64rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #86efac;
  border: 1px solid rgba(110, 231, 183, 0.2);
  border-radius: 999px;
  padding: 0.22rem 0.5rem;
  background: rgba(16, 185, 129, 0.08);
}

.mail-dot {
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 50%;
  display: inline-block;
  box-shadow: 0 0 10px currentColor;
}

.mail-address {
  font-size: 1.04rem;
  font-weight: 700;
  color: #dff8ff;
}

.mail-alias {
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7dd3fc;
}

.mail-footer {
  font-size: 0.72rem;
  color: rgba(226, 247, 255, 0.72);
}

.mail-footer strong {
  display: inline-grid;
  place-items: center;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  background: rgba(103, 232, 249, 0.14);
  color: #f8fdff;
  font-size: 0.72rem;
}
</style>
