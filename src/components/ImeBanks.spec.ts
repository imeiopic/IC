import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ImeBanks from './ImeBanks.vue';

describe('ImeBanks', () => {
  it('adds, removes, and routes fiat funds in the bank admin dashboard', async () => {
    const wrapper = mount(ImeBanks);

    expect(wrapper.text()).toContain('Bank Administration');
    expect(wrapper.text()).toContain('Available liquidity');

    const [nameInput, accountInput, regionInput, balanceInput] = wrapper.findAll('input');
    await nameInput.setValue('Atlantic Treasury');
    await accountInput.setValue('AT-909');
    await regionInput.setValue('Miami');
    await balanceInput.setValue(50000);

    await wrapper.find('form.bank-form').trigger('submit.prevent');
    expect(wrapper.text()).toContain('Atlantic Treasury');

    const removeButton = wrapper.find('.remove-button');
    await removeButton.trigger('click');
    expect(wrapper.text()).toContain('removed from the admin ledger');

    const selects = wrapper.findAll('select');
    await selects[0].setValue('treasury-us');
    await selects[1].setValue('operating-eu');

    const routeAmountInput = wrapper.findAll('input')[3];
    await routeAmountInput.setValue(15000);

    await wrapper.findAll('form')[1].trigger('submit.prevent');
    expect(wrapper.text()).toContain('routed');

    wrapper.unmount();
  });

  it('blocks transfers above the source account balance', async () => {
    const wrapper = mount(ImeBanks);

    const selects = wrapper.findAll('select');
    await selects[0].setValue('treasury-us');
    await selects[1].setValue('operating-eu');

    const routeAmountInput = wrapper.findAll('input')[3];
    await routeAmountInput.setValue(999999999);

    await wrapper.findAll('form')[1].trigger('submit.prevent');
    expect(wrapper.text()).toContain('Choose a valid source and destination');

    wrapper.unmount();
  });
});
