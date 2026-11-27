import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import GroundPayment from './GroundPayment.vue';

const routeState = vi.hoisted(() => ({
  query: {},
  name: undefined as string | undefined,
}));

vi.mock('vue-router', () => ({
  useRoute: () => routeState,
}));

vi.mock('@/views/ConnectBank.vue', () => ({
  default: {
    name: 'ConnectBankStub',
    props: ['heading', 'feeLabel', 'amount', 'currency', 'description', 'paymentKind', 'actionLabel'],
    template: '<div class="connect-bank-stub">connect-bank</div>',
  },
}));

vi.mock('@/views/NoBank.vue', () => ({
  default: {
    name: 'NoBankStub',
    template: '<div class="no-bank-stub">no-bank</div>',
  },
}));

describe('GroundPayment', () => {
  beforeEach(() => {
    routeState.query = {};
    routeState.name = undefined;
  });

  it('renders the ConnectBank flow by default', () => {
    const wrapper = mount(GroundPayment);

    expect(wrapper.find('.connect-bank-stub').exists()).toBe(true);
    expect(wrapper.find('.no-bank-stub').exists()).toBe(false);
    expect(wrapper.findComponent({ name: 'ConnectBankStub' }).props()).toMatchObject({
      feeLabel: 'Grounding payment',
      amount: 10,
      currency: 'USD',
      paymentKind: 'grounding payment',
    });
  });

  it('renders the NoBank flow when the route is in no-bank mode', () => {
    routeState.query = { mode: 'no-bank' };

    const wrapper = mount(GroundPayment);

    expect(wrapper.find('.no-bank-stub').exists()).toBe(true);
    expect(wrapper.find('.connect-bank-stub').exists()).toBe(false);
  });
});
