import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, nextTick } from 'vue';
import FaceEntry from './FaceEntry.vue';

const { mockUser, biometricLookupCallable, routerPush, signInWithCustomTokenMock } = vi.hoisted(() => ({
  mockUser: null,
  biometricLookupCallable: vi.fn(),
  routerPush: vi.fn(),
  signInWithCustomTokenMock: vi.fn(),
}));

vi.mock('../useAuth', () => ({
  useAuth: () => ({ user: { value: mockUser } }),
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: routerPush }),
}));

vi.mock('@/firebase', () => ({
  auth: {},
  biometricLookupCallable,
  verify2FaCallable: vi.fn(),
}));

vi.mock('firebase/auth', () => ({
  signInWithCustomToken: signInWithCustomTokenMock,
}));

const CamFaceCaptureStub = defineComponent({
  name: 'CamFaceCapture',
  props: ['userName', 'isUploading', 'uploadMessage'],
  emits: ['image-captured', 'upload-request', 'error'],
  template: `
    <div class="cam-face-capture-stub">
      <button class="trigger-capture" @click="$emit('image-captured', 'data:image/jpeg;base64,test', 'blink'); $emit('upload-request', 'data:image/jpeg;base64,test', 'blink')">capture</button>
    </div>
  `,
});

describe('FaceEntry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('looks up an existing account after a face capture and logs the user in', async () => {
    biometricLookupCallable.mockResolvedValue({
      data: {
        success: true,
        accountExists: true,
        message: 'Account found.',
        customToken: 'custom-token',
      },
    });
    signInWithCustomTokenMock.mockResolvedValue({ user: { uid: 'user-123' } });

    const wrapper = mount(FaceEntry, {
      global: {
        stubs: {
          CamFaceCapture: CamFaceCaptureStub,
        },
      },
    });

    await wrapper.findComponent(CamFaceCaptureStub).find('.trigger-capture').trigger('click');
    await nextTick();
    await nextTick();

    expect(biometricLookupCallable).toHaveBeenCalledWith({
      imageData: 'data:image/jpeg;base64,test',
      livenessAction: 'blink',
    });
    expect(signInWithCustomTokenMock).toHaveBeenCalled();
  });

  it('routes to sign up when no matching account is found', async () => {
    biometricLookupCallable.mockResolvedValue({
      data: {
        success: true,
        accountExists: false,
        message: 'No matching account found.',
      },
    });

    const wrapper = mount(FaceEntry, {
      global: {
        stubs: {
          CamFaceCapture: CamFaceCaptureStub,
        },
      },
    });

    await wrapper.findComponent(CamFaceCaptureStub).find('.trigger-capture').trigger('click');
    await nextTick();
    await nextTick();

    expect(JSON.parse(window.sessionStorage.getItem('pending-face-entry-biometric') || '{}')).toMatchObject({
      imageData: 'data:image/jpeg;base64,test',
      livenessAction: 'blink',
    });
    expect(routerPush).toHaveBeenCalledWith({ path: '/signup', query: { biometric: 'pending' } });
    expect(wrapper.text()).toContain('No matching account found.');
  });
});
