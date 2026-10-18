import { describe, expect, it, beforeEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import CamFaceCapture from './CamFaceCapture.vue';

describe('CamFaceCapture', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  });

  it('starts the camera automatically on mount', async () => {
    const getUserMedia = vi.fn().mockResolvedValue({
      getTracks: () => [],
    });

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });

    const wrapper = mount(CamFaceCapture, {
      props: {
        userName: 'Ada',
      },
    });

    await wrapper.vm.$nextTick();

    expect(getUserMedia).toHaveBeenCalledWith({
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    });
  });

  it('captures and requests biometric processing with one Capture Face button', async () => {
    const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [] });
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', { configurable: true, get: () => 640 });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', { configurable: true, get: () => 480 });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,ZmFrZQ==');

    const wrapper = mount(CamFaceCapture);
    await flushPromises();

    const buttons = wrapper.findAll('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].text()).toBe('Capture Face');
    await buttons[0].trigger('click');

    expect(wrapper.emitted('image-captured')).toEqual([['data:image/jpeg;base64,ZmFrZQ==', null]]);
    expect(wrapper.emitted('upload-request')).toEqual([['data:image/jpeg;base64,ZmFrZQ==', null]]);
  });
});
