import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HomePage from './HomePage.vue';

const { routerPush } = vi.hoisted(() => ({
  routerPush: vi.fn(),
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
  useRoute: () => ({ query: {} }),
}));

vi.mock('@coreui/vue', () => ({
  CContainer: {
    template: '<div><slot /></div>',
  },
}));

vi.mock('@/components/layout/AppNavbar.vue', () => ({
  default: {
    name: 'AppNavbar',
    template: '<nav data-test="app-navbar" />',
    props: ['user', 'role', 'shieldActive'],
  },
}));

describe('HomePage', () => {
  beforeEach(() => {
    routerPush.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the intro, entry, ISSAC, face-login, and funding buttons with titles', () => {
    const wrapper = mount(HomePage);

    expect(wrapper.findAll('button')).toHaveLength(7);
    expect(wrapper.find('.hidden-live-link').classes()).toContain('active');
    expect(wrapper.find('img[alt="Enter the VRE"]').exists()).toBe(true);
    expect(wrapper.find('img[alt="Enter ISSAC collaborative"]').exists()).toBe(true);
    expect(wrapper.find('img[alt="Face login"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('IOPIC');
    expect(wrapper.text()).toContain('Now raising');
    expect(wrapper.text()).toContain('Enter the VRE');
    expect(wrapper.text()).toContain('Enter ISSAC collaborative');
    expect(wrapper.text()).toContain('Face Login');
    expect(wrapper.text()).toContain('Fund the launch');
  });

  it('shows the full-screen portal image for the splash and fades it out before revealing the home shell', async () => {
    vi.useFakeTimers();
    const wrapper = mount(HomePage);

    expect(wrapper.find('.portal-loading').exists()).toBe(true);
    expect(wrapper.find('.portal-loading img').attributes('src')).toContain('portaltovre.jpg');

    await vi.advanceTimersByTimeAsync(999);
    expect(wrapper.find('.portal-loading').exists()).toBe(true);

    await vi.advanceTimersByTimeAsync(1);
    expect(wrapper.find('.portal-loading').exists()).toBe(true);
    expect(wrapper.find('.portal-loading').classes()).toContain('portal-loading--exiting');

    await vi.advanceTimersByTimeAsync(5000);
    expect(wrapper.find('.portal-loading').exists()).toBe(false);

    wrapper.unmount();
    vi.useRealTimers();
  });

  it('keeps the portal visible for an extra second after render even when the image loads early', async () => {
    vi.useFakeTimers();
    const originalImage = globalThis.Image;
    globalThis.Image = class {
      onload?: () => void;
      onerror?: () => void;
      set src(_value: string) {
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    } as typeof Image;

    const wrapper = mount(HomePage);

    await vi.advanceTimersByTimeAsync(2500);
    expect(wrapper.find('.portal-loading').exists()).toBe(true);

    await vi.advanceTimersByTimeAsync(2500);
    expect(wrapper.find('.portal-loading').exists()).toBe(false);

    globalThis.Image = originalImage;
    wrapper.unmount();
    vi.useRealTimers();
  });

  it('routes each action button to its matching flow', async () => {
    const wrapper = mount(HomePage);
    const getButton = (text: string) => wrapper.findAll('button').find((button) => button.text() === text);

    await getButton('Open deck')?.trigger('click');
    expect(routerPush).not.toHaveBeenCalled();

    await getButton('Enter the VRE')?.trigger('click');
    expect(routerPush).toHaveBeenLastCalledWith({ name: 'CreateMyWorld' });

    await getButton('Enter ISSAC collaborative')?.trigger('click');
    expect(routerPush).toHaveBeenLastCalledWith({ name: 'JoinISSACCollaborative' });

    await getButton('Face Login')?.trigger('click');
    expect(routerPush).toHaveBeenLastCalledWith({ name: 'FaceEntry' });

    await getButton('IME ONLINE')?.trigger('click');
    expect(routerPush).toHaveBeenLastCalledWith({ name: 'ImeOnline' });

    await getButton('Fund the launch')?.trigger('click');
    expect(routerPush).toHaveBeenLastCalledWith({ name: 'Funding' });
  });
});
