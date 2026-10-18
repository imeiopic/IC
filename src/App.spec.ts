import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.vue';

vi.mock('vue-router', async () => {
  const actual = await vi.importActual<typeof import('vue-router')>('vue-router');
  return {
    ...actual,
    useRoute: () => ({ meta: { layout: 'full-screen' } }),
  };
});

vi.mock('@/services/ResonanceManager', () => ({
  resonanceManager: {
    resonanceIndex: { value: 0 },
    isTransmuting: { value: false },
  },
}));

describe('App shell layout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('hides the shared header for full-screen routes', async () => {
    const wrapper = mount(App, {
      global: {
        stubs: {
          RouterView: true,
        },
      },
    });

    vi.advanceTimersByTime(2000);
    await Promise.resolve();

    expect(wrapper.find('header').exists()).toBe(false);
    expect(wrapper.find('.app-main').classes()).toContain('is-full-screen');
  });
});
