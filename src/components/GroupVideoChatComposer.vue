<template>
  <form class="composer" @submit.prevent="handleSubmit">
    <input
      v-model="model"
      type="text"
      class="composer-input"
      placeholder="Transmit signal..."
      autocomplete="off"
      :disabled="disabled"
    />
    <button type="submit" class="composer-button" :disabled="disabled || !model.trim()">
      Send
    </button>
  </form>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const model = defineModel<string>({ default: '' });

const emit = defineEmits<{
  (event: 'send'): void;
}>();

function handleSubmit() {
  if (!model.value.trim()) return;
  emit('send');
}
</script>

<style scoped>
.composer {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  margin-top: 0.75rem;
}

.composer-input {
  flex: 1;
  min-width: 0;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  border: 1px solid rgba(103, 232, 249, 0.18);
  background: rgba(2, 6, 23, 0.82);
  color: #e2f7ff;
  outline: none;
}

.composer-input::placeholder {
  color: rgba(148, 163, 184, 0.7);
}

.composer-input:focus {
  border-color: rgba(103, 232, 249, 0.42);
  box-shadow: 0 0 0 3px rgba(103, 232, 249, 0.14);
}

.composer-button {
  border: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.24), rgba(14, 116, 144, 0.6));
  color: #ecfeff;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0.8rem 1rem;
  cursor: pointer;
}

.composer-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
