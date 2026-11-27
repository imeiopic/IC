import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useMeshStore, MutationTypes } from '@/stores/meshStore';
import { ledgerStream } from '@/services/LedgerStreamService';

export type LinkedBankAccount = {
  id: string;
  name: string;
  status: string;
  sessionId?: string;
  accountId?: string;
  balance?: number;
};

export type BankTransferHistoryEntry = {
  id: string;
  direction: string;
  from: string;
  to: string;
  amount: number;
  timestamp: string;
};

const readPersistedNumber = (key: string, fallback: number) => {
  try {
    const storedValue = localStorage.getItem(key);
    if (storedValue === null) return fallback;
    const parsed = Number(storedValue);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const readPersistedTransferHistory = () => {
  try {
    const storedValue = localStorage.getItem('io_bank_transfer_history');
    if (!storedValue) return [] as BankTransferHistoryEntry[];
    const parsed = JSON.parse(storedValue);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as BankTransferHistoryEntry[];
  }
};

export const useBankLinkingStore = defineStore('bankLinking', () => {
  const mesh = useMeshStore();

  // State
  let initialBanks: LinkedBankAccount[] = [];
  try {
    const storedBanks = localStorage.getItem('io_linked_banks');
    if (storedBanks) {
      initialBanks = JSON.parse(storedBanks).map((bank: Partial<LinkedBankAccount>) => ({
        ...bank,
        balance: Number(bank.balance ?? 0),
      }));
    }
  } catch (e) {
    console.error('Failed to parse linked banks from local storage', e);
  }

  const linkedBanks = ref<LinkedBankAccount[]>(initialBanks);
  const isBankLinkingInProgress = ref(false);
  const bankLinkingError = ref<string | null>(null);
  const bankLinkingSuccess = ref<string | null>(null);
  const tierColor = ref('#00e5ff');
  const iowbBalance = ref(readPersistedNumber('io_iowb_balance', 2500));
  const transferHistory = ref<BankTransferHistoryEntry[]>(readPersistedTransferHistory());

  watch(
    linkedBanks,
    (newBanks) => {
      localStorage.setItem('io_linked_banks', JSON.stringify(newBanks));
    },
    { deep: true }
  );

  watch(
    iowbBalance,
    (newBalance) => {
      localStorage.setItem('io_iowb_balance', String(newBalance));
    },
    { deep: true }
  );

  watch(
    transferHistory,
    (newHistory) => {
      localStorage.setItem('io_bank_transfer_history', JSON.stringify(newHistory));
    },
    { deep: true }
  );

  // Getters
  const isBankLinked = computed(() => linkedBanks.value.length > 0);

  // Actions
  const initiateBankLink = async (
    bankDetails: { id: string; name: string; balance?: number },
    userId?: string
  ) => {
    isBankLinkingInProgress.value = true;
    bankLinkingError.value = null;

    try {
      const resolvedUserId = userId || (typeof window !== 'undefined' ? localStorage.getItem('lastUserId') : null);
      if (resolvedUserId) {
        // Local bookkeeping is intentionally lightweight: bank links are direct-transfer anchors, not Stripe sessions.
      }

      const sessionId = `direct-bank-${Date.now()}`;
      const accountId = `acct_${bankDetails.id}_${Date.now()}`;

      linkedBanks.value = linkedBanks.value.filter((bank) => bank.id !== bankDetails.id);
      linkedBanks.value.push({
        ...bankDetails,
        balance: Number(bankDetails.balance ?? 2500),
        status: 'active',
        sessionId,
        accountId,
      });

      try {
        ledgerStream.broadcast(MutationTypes.BANK_CONNECTION_ESTABLISHED, {
          bankId: bankDetails.id,
          bankName: bankDetails.name,
          accountId,
          sessionId,
        });
      } catch (ledgerError) {
        console.warn('[BANK_LINK_LEDGER_SYNC_FALLBACK]', ledgerError);
      }

      mesh.applyMutation({
        type: MutationTypes.BANK_CONNECTION_ESTABLISHED,
        payload: {
          bankId: bankDetails.id,
          bankName: bankDetails.name,
          accountId,
          sessionId,
        },
        sequenceId: Date.now(),
        targetThread: mesh.activeThreads,
        timestamp: Date.now(),
      });

      setBankLinkingSuccess(`${bankDetails.name} linked for direct bank transfer.`);
    } catch (err: any) {
      setBankLinkingError(err.message || 'Failed to establish a direct bank link.');
    } finally {
      isBankLinkingInProgress.value = false;
    }
  };

  const removeBankLink = async (bankId: string) => {
    isBankLinkingInProgress.value = true;
    bankLinkingError.value = null;

    try {
      // Simulate API removal delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const bankToRemove = linkedBanks.value.find((bank) => bank.id === bankId);
      const accountId = bankToRemove ? (bankToRemove as any).accountId : null;

      const functions = getFunctions();
      const disconnectAccount = httpsCallable(functions, 'disconnectFinancialAccount');

      const result: any = await disconnectAccount({ accountId, bankId });

      if (!result.data.success) {
        throw new Error(result.data.message || 'Failed to disconnect account on the server.');
      }

      linkedBanks.value = linkedBanks.value.filter((bank) => bank.id !== bankId);
    } catch (err: any) {
      bankLinkingError.value = err.message || 'Failed to remove the bank link.';
    } finally {
      isBankLinkingInProgress.value = false;
    }
  };

  const setBankLinkingSuccess = (msg: string | null) => {
    bankLinkingSuccess.value = msg;
    if (msg) {
      bankLinkingError.value = null;
    }
  };

  const setBankLinkingError = (msg: string | null) => {
    bankLinkingError.value = msg;
    if (msg) {
      bankLinkingSuccess.value = null;
    }
  };

  const handleBankLinkExit = () => {
    isBankLinkingInProgress.value = false;
  };

  const fetchBankLinkingStatus = async () => {
    // Implementation for syncing status with backend
  };

  const setIOWBBalance = (balance: number) => {
    iowbBalance.value = Number.isFinite(balance) ? balance : 0;
  };

  const recordTransfer = (entry: BankTransferHistoryEntry) => {
    transferHistory.value = [entry, ...transferHistory.value].slice(0, 6);
  };

  const clearTransferHistory = () => {
    transferHistory.value = [];
  };

  const resetBankLinkingState = () => {
    linkedBanks.value = [];
    bankLinkingError.value = null;
    bankLinkingSuccess.value = null;
    isBankLinkingInProgress.value = false;
    iowbBalance.value = 0;
    transferHistory.value = [];
  };

  return {
    linkedBanks,
    isBankLinkingInProgress,
    bankLinkingError,
    bankLinkingSuccess,
    isBankLinked,
    tierColor,
    iowbBalance,
    transferHistory,
    initiateBankLink,
    removeBankLink,
    setBankLinkingError,
    setBankLinkingSuccess,
    setIOWBBalance,
    recordTransfer,
    clearTransferHistory,
    handleBankLinkExit,
    fetchBankLinkingStatus,
    resetBankLinkingState,
  };
});
