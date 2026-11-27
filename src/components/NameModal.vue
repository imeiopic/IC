<template>
  <div class="name-modal" role="dialog" aria-modal="true">
    <div class="name-modal__card">
      <p class="eyebrow">WORLD NAME</p>
      <h2>Choose a name</h2>

      <form class="name-form" @submit.prevent="submitName">
        <label class="field" for="world-name-input">
          <span>Identity name</span>
          <input
            id="world-name-input"
            ref="nameInput"
            v-model="draftName"
            type="text"
            maxlength="40"
            placeholder="Aster Stone"
            autocomplete="name"
            aria-label="Your world name"
          />
        </label>

        <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>

        <div class="button-row">
          <button class="secondary-button" type="button" @click="closeModal">Back</button>
          <button class="primary-button" type="submit" :disabled="!draftName.trim()">
            Continue
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';

const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'name-submitted', payload: { fullName: string }): void;
}>();

const draftName = ref('');
const errorMessage = ref('');
const nameInput = ref<HTMLInputElement | null>(null);

onMounted(() => {
  nextTick(() => {
    nameInput.value?.focus();
  });
});

const closeModal = () => {
  emit('close');
};

const submitName = () => {
  const nextName = draftName.value.trim();

  if (!nextName) {
    errorMessage.value = 'Please enter a valid world name to continue.';
    return;
  }

  errorMessage.value = '';
  emit('name-submitted', { fullName: nextName });
};
</script>

<style scoped>
.name-modal {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(2, 6, 23, 0.72);
  padding: 1rem;
}

.name-modal__card {
  width: min(420px, 100%);
  background: rgba(15, 23, 42, 0.94);
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 18px;
  padding: 1.5rem;
  color: #e2f7ff;
  box-shadow: 0 16px 40px rgba(2, 6, 23, 0.36);
}

.eyebrow {
  margin: 0 0 0.5rem;
  color: #67e8f9;
  font-size: 0.72rem;
  letter-spacing: 0.2rem;
  text-transform: uppercase;
  font-weight: 800;
}

h2 {
  margin: 0 0 1.1rem;
  font-size: clamp(1.5rem, 4vw, 2.2rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.name-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.field span {
  color: #cdeaf5;
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.field input {
  width: 100%;
  border: 1px solid rgba(125, 211, 252, 0.3);
  background: rgba(15, 23, 42, 0.9);
  color: #f8fafc;
  border-radius: 12px;
  padding: 0.85rem 0.9rem;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.field input:focus {
  border-color: rgba(103, 232, 249, 0.9);
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.18);
}

.button-row {
  display: flex;
  gap: 0.8rem;
  justify-content: flex-end;
}

.primary-button,
.secondary-button {
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.primary-button {
  border: 1px solid rgba(34, 211, 238, 0.75);
  background: linear-gradient(180deg, rgba(14, 116, 144, 0.8), rgba(8, 47, 73, 0.94));
  color: white;
}

.primary-button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.secondary-button {
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.7);
  color: #e2f7ff;
}

.primary-button:not(:disabled):hover,
.secondary-button:hover {
  transform: translateY(-1px);
}

.error-message {
  color: #fca5a5;
  font-size: 0.8rem;
  min-height: 1rem;
}
</style>
