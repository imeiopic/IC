import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { useWiFi } from './useWiFi';

const TestComponent = defineComponent({
  setup() {
    return useWiFi();
  },
  template: '<div />',
});

describe('useWiFi composable', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('reads the initial network state from navigator', () => {
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();
    const connection = {
      effectiveType: '4g',
      downlink: 10,
      rtt: 50,
      addEventListener,
      removeEventListener,
    };

    vi.stubGlobal('navigator', {
      onLine: true,
      connection,
    });

    const wrapper = mount(TestComponent);

    expect(wrapper.vm.isOnline).toBe(true);
    expect(wrapper.vm.connectionType).toBe('4g');
    expect(wrapper.vm.downlink).toBe(10);
    expect(wrapper.vm.rtt).toBe(50);
  });

  it('updates its state when connectivity events fire', () => {
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();
    const connection = {
      effectiveType: '3g',
      downlink: 1.5,
      rtt: 100,
      addEventListener,
      removeEventListener,
    };

    vi.stubGlobal('navigator', {
      onLine: true,
      connection,
    });

    const wrapper = mount(TestComponent);

    Object.defineProperty(window.navigator, 'onLine', {
      configurable: true,
      value: false,
    });

    connection.effectiveType = '4g';
    connection.downlink = 20;
    connection.rtt = 25;

    window.dispatchEvent(new Event('offline'));
    window.dispatchEvent(new Event('online'));

    expect(wrapper.vm.isOnline).toBe(false);
    expect(wrapper.vm.connectionType).toBe('4g');
    expect(wrapper.vm.downlink).toBe(20);
    expect(wrapper.vm.rtt).toBe(25);
  });

  it('removes event listeners when the component unmounts', () => {
    const addEventListener = vi.fn();
    const removeEventListener = vi.fn();
    const connection = {
      effectiveType: '4g',
      downlink: 5,
      rtt: 30,
      addEventListener,
      removeEventListener,
    };

    vi.stubGlobal('navigator', {
      onLine: true,
      connection,
    });

    const wrapper = mount(TestComponent);
    wrapper.unmount();

    expect(removeEventListener).toHaveBeenCalled();
  });
});
