import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useTransactionStore = defineStore('transactionStore', () => {
  const transactions = ref<Array<Record<string, unknown>>>([]);
  const showThankYou = ref(false);

  function closeThankYouModal() {
    showThankYou.value = false;
  }

  return {
    transactions,
    showThankYou,
    closeThankYouModal
  };
});
