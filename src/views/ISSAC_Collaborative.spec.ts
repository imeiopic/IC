import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import ISSACCollaborative from './ISSAC_Collaborative.vue';

const { routerPush } = vi.hoisted(() => ({
  routerPush: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
}));

describe('ISSACCollaborative', () => {
  it('renders the charter and routes users to the VRE and join flow', async () => {
    const wrapper = mount(ISSACCollaborative);

    expect(wrapper.find('h1').text()).toContain('Global Council for the Virtual Real Earth');
    expect(wrapper.text()).toContain('ISSAC Collaborative');

    const actionButtons = wrapper.findAll('button');
    const vreButton = actionButtons.find((button) => button.text() === 'Enter the VRE');
    const joinButton = actionButtons.find((button) => button.text() === 'Join ISSAC Collaborative');

    expect(vreButton).toBeTruthy();
    expect(joinButton).toBeTruthy();

    await joinButton!.trigger('click');

    expect(routerPush).toHaveBeenCalledWith({ name: 'JoinISSACCollaborative' });

    await vreButton!.trigger('click');

    expect(routerPush).toHaveBeenLastCalledWith({ name: 'home' });
    wrapper.unmount();
  });
});
