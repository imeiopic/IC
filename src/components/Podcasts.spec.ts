// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import Podcasts from './Podcasts.vue';

describe('Podcasts.vue', () => {
  it('opens the selected podcast in a modal with an external link instead of a blocked iframe', async () => {
    const wrapper = mount(Podcasts);

    const buttons = wrapper.findAll('button.podcast-button');
    expect(buttons).toHaveLength(12);
    expect(wrapper.text()).toContain('The 16-Thread Reality Manifesto');
    expect(buttons[0].text()).toContain('The 16-Thread Reality Manifesto');

    expect(wrapper.find('.podcast-modal').exists()).toBe(false);

    await buttons[0].trigger('click');

    const modal = wrapper.find('.podcast-modal');
    expect(modal.exists()).toBe(true);
    expect(wrapper.find('iframe').exists()).toBe(false);

    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const opener = wrapper.find('.open-tab-link');
    expect(opener.text()).toContain('Open in new tab');

    await opener.trigger('click');

    expect(openSpy).toHaveBeenCalledWith(
      'https://speechify.app.link/TuS7X3gab5b',
      '_blank',
      'noopener,noreferrer',
    );
  });
});
