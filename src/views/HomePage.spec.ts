import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HomePage from './HomePage.vue';

const { routerPush } = vi.hoisted(() => ({
  routerPush: vi.fn(),
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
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

  it('renders the intro, join, and face-login image buttons with titles', () => {
    const wrapper = mount(HomePage);

    expect(wrapper.findAll('button')).toHaveLength(3);
    expect(wrapper.find('img[alt="THE 16-THREAD REALITY"]').exists()).toBe(true);
    expect(wrapper.find('img[alt="Join"]').exists()).toBe(true);
    expect(wrapper.find('img[alt="Face login"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('THE 16-THREAD REALITY');
    expect(wrapper.text()).toContain('Join the Mesh');
    expect(wrapper.text()).toContain('Face Login');
  });

  it('routes each image button to its matching flow', async () => {
    const wrapper = mount(HomePage);
    const buttons = wrapper.findAll('button');

    await buttons[1].trigger('click');
    expect(routerPush).toHaveBeenLastCalledWith({ name: 'Onboarding' });

    await buttons[2].trigger('click');
    expect(routerPush).toHaveBeenLastCalledWith({ name: 'FaceEntry' });
  });
});
