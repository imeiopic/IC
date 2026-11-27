import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import CamFaceCapture from './CamFaceCapture.vue';

describe('CamFaceCapture', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', { configurable: true, value: 0 });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', { configurable: true, value: 0 });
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

  it('captures and emits a biometric hash while keeping the upload image payload', async () => {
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
    await flushPromises();

    const imageCaptured = wrapper.emitted('image-captured')?.[0];
    expect(imageCaptured).toHaveLength(2);
    expect(imageCaptured?.[0]).toMatch(/^[a-f0-9]{64}$/i);
    expect(imageCaptured?.[1]).toBe('FACE_BIOMETRIC_ENROLLMENT');

    expect(wrapper.emitted('raw-face-image')).toEqual([['data:image/jpeg;base64,ZmFrZQ==', 'FACE_BIOMETRIC_ENROLLMENT']]);
    expect(wrapper.emitted('upload-request')).toEqual([['data:image/jpeg;base64,ZmFrZQ==', 'FACE_BIOMETRIC_ENROLLMENT']]);
  });
});
