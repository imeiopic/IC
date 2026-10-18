import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive, ref } from 'vue';
import BankLinkingSection from './BankLinkingSection.vue';

const mockInitiateStripeFinancialLink = vi.fn();
const mockInitiateBankLink = vi.fn();
const mockRemoveBankLink = vi.fn();
const user = ref({ uid: 'user-123' });

const bankState = reactive({
  linkedBanks: [{ id: 'chase', name: 'Chase', status: 'active' }],
  isBankLinked: true,
  isBankLinkingInProgress: false,
  bankLinkingError: null as string | null,
});

const mockBankStore = {
  linkedBanks: [] as Array<{ id: string; name: string; status: string }>,
  isBankLinked: false,
  isBankLinkingInProgress: false,
  bankLinkingError: null as string | null,
  bankLinkingSuccess: null as string | null,
  initiateStripeFinancialLink: mockInitiateStripeFinancialLink,
  initiateBankLink: mockInitiateBankLink,
  removeBankLink: mockRemoveBankLink,
};

vi.mock('@/stores/bankLinking', () => ({
  useBankLinkingStore: () => mockBankStore,
}));

vi.mock('@/composables/useAuth', () => ({
  useAuth: () => ({
    user,
    claims: {},
    isInitialized: ref(true),
    isAdmin: ref(false),
    isEditor: ref(false),
    isSystem: ref(false),
    refreshClaims: vi.fn(),
    ensureAuthInitialized: vi.fn(),
  }),
}));

vi.mock('@/stores/meshStore', () => ({
  useMeshStore: () => ({
    nodeId: 'node-1',
    logEvent: vi.fn(),
  }),
}));

vi.mock('@/services/LedgerStreamService', () => ({
  ledgerStream: {
    broadcast: vi.fn(),
  },
}));

describe('BankLinkingSection', () => {
  beforeEach(() => {
    mockInitiateStripeFinancialLink.mockReset();
    mockInitiateBankLink.mockReset();
    mockRemoveBankLink.mockReset();
    user.value = { uid: 'user-123' };
    Object.assign(mockBankStore, {
      linkedBanks: [{ id: 'chase', name: 'Chase', status: 'active' }],
      isBankLinked: true,
      isBankLinkingInProgress: false,
      bankLinkingError: null,
      bankLinkingSuccess: null,
    });
    bankState.linkedBanks = [{ id: 'chase', name: 'Chase', status: 'active' }];
    bankState.isBankLinked = true;
    bankState.isBankLinkingInProgress = false;
    bankState.bankLinkingError = null;
  });

  it('links a selected bank and shows the linked account list', async () => {
    const wrapper = mount(BankLinkingSection);

    await wrapper.get('[data-testid="link-chase"]').trigger('click');

    expect(mockInitiateStripeFinancialLink).toHaveBeenCalledWith('user-123', { id: 'chase', name: 'Chase' });
    expect(wrapper.text()).toContain('Chase');
  });

  it('removes a linked bank when requested', async () => {
    const wrapper = mount(BankLinkingSection);

    await wrapper.get('[data-testid="remove-chase"]').trigger('click');

    expect(mockRemoveBankLink).toHaveBeenCalledWith('chase');
  });
});
