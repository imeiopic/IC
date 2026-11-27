import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import NameModal from './NameModal.vue';

describe('NameModal', () => {
  it('emits the submitted world name when the form is valid', async () => {
    const wrapper = mount(NameModal);

    await wrapper.find('input').setValue('Aster Stone');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('name-submitted')).toEqual([[{ fullName: 'Aster Stone' }]]);
    expect(wrapper.text()).not.toContain('Please enter a valid world name');
  });

  it('blocks blank submissions and shows a validation message', async () => {
    const wrapper = mount(NameModal);

    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('name-submitted')).toBeUndefined();
    expect(wrapper.text()).toContain('Please enter a valid world name');
  });
});
