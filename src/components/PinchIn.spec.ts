import { mount, flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PinchIn from './PinchIn.vue';

const mocks = vi.hoisted(() => ({
  bankPayment: vi.fn(),
  push: vi.fn(),
  banks: [{ id: 'bank-1', name: 'Selected Bank', status: 'active', accountId: 'fca_123' }],
}));

vi.mock('@/firebase', () => ({
  auth: { currentUser: { displayName: 'Account Holder' } },
  functions: {},
}));
vi.mock('@/stores/bankLinking', () => ({
  useBankLinkingStore: () => ({ linkedBanks: mocks.banks }),
}));
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mocks.push }),
  useRoute: () => ({ query: {} }),
}));
vi.mock('firebase/functions', () => ({
  httpsCallable: (_functions: unknown, name: string) => {
    if (name === 'createPinchInBankPaymentIntent') return mocks.bankPayment;
    throw new Error(`Unexpected function: ${name}`);
  },
}));

describe('PinchIn catalog checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.bankPayment.mockResolvedValue({ data: { success: true, status: 'processing' } });
  });

  it('shows direct bank totals for each catalog item without a payment-method dropdown', async () => {
    const wrapper = mount(PinchIn);
    const expected = ['$10.00', '$20.00', '$50.00', '$100.00'];

    for (let index = 0; index < expected.length; index++) {
      await wrapper.findAll('.pinchin-card .pinchin-action')[index].trigger('click');
      const totals = wrapper.find('.pinchin-totals').text();
      expect(totals).toContain(expected[index]);
      expect(totals).not.toContain('1.5%');
      expect(wrapper.text()).not.toContain('Card');
      await wrapper.find('.pinchin-close').trigger('click');
    }
    wrapper.unmount();
  });

  it('requires ACH consent and sends the selected bank and item', async () => {
    const wrapper = mount(PinchIn);
    await wrapper.findAll('.pinchin-card .pinchin-action')[1].trigger('click');
    expect(wrapper.find('.pinchin-totals').text()).toContain('$20.00');
    await wrapper.find('.pinchin-shell .pinchin-action').trigger('click');
    expect(mocks.bankPayment).not.toHaveBeenCalled();
    expect(wrapper.find('[role="alert"]').text()).toContain('authorize');
    await wrapper.find('.pinchin-consent input').setValue(true);
    await wrapper.find('.pinchin-shell .pinchin-action').trigger('click');
    await flushPromises();
    expect(mocks.bankPayment).toHaveBeenCalledWith(expect.objectContaining({
      itemId: 'lunch',
      bankId: 'bank-1',
      billingName: 'Account Holder',
      achAuthorized: true,
      paymentAttemptId: expect.any(String),
    }));
    expect(wrapper.find('[role="status"]').text()).toContain('processing');
    expect(wrapper.find<HTMLButtonElement>('.pinchin-shell .pinchin-action').element.disabled).toBe(true);
    wrapper.unmount();
  });

  it('shows direct bank failures without a card fallback', async () => {
    mocks.bankPayment.mockRejectedValue(new Error('The direct bank payment was not confirmed to have started.'));
    const wrapper = mount(PinchIn);
    await wrapper.findAll('.pinchin-card .pinchin-action')[0].trigger('click');
    await wrapper.find('.pinchin-consent input').setValue(true);
    await wrapper.find('.pinchin-shell .pinchin-action').trigger('click');
    await flushPromises();
    expect(mocks.bankPayment).toHaveBeenCalledWith(expect.objectContaining({
      itemId: 'coffee',
      bankId: 'bank-1',
      billingName: 'Account Holder',
      achAuthorized: true,
      paymentAttemptId: expect.any(String),
    }));
    expect(wrapper.find('[role="alert"]').text()).toContain('The direct bank payment was not confirmed to have started.');
    wrapper.unmount();
  });

  it('requires linked-bank authorization for a custom direct contribution', async () => {
    const wrapper = mount(PinchIn, { props: { item: { name: 'Custom', price: 12 } } });
    expect(wrapper.find('.pinchin-field').exists()).toBe(false);
    await wrapper.find('.pinchin-shell .pinchin-action').trigger('click');
    expect(wrapper.find('[role="alert"]').text()).toContain('Select a linked bank');
    wrapper.unmount();
  });
});
