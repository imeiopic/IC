import { describe, it, expect, vi, beforeEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import Signup from './Signup.vue';

const {
  createUserWithEmailAndPasswordMock,
  signInWithPopupMock,
  createInstanceMock,
  biometricEnrollCallable,
  routeMock,
  replaceMock,
} = vi.hoisted(() => ({
  createUserWithEmailAndPasswordMock: vi.fn(),
  signInWithPopupMock: vi.fn(),
  createInstanceMock: vi.fn(),
  biometricEnrollCallable: vi.fn(),
  routeMock: { value: { path: '/signup', query: {} as Record<string, string> } },
  replaceMock: vi.fn(),
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ currentRoute: routeMock, replace: replaceMock }),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({})),
  createUserWithEmailAndPassword: createUserWithEmailAndPasswordMock,
  GoogleAuthProvider: vi.fn(),
  signInWithPopup: signInWithPopupMock,
}));

vi.mock('../createInstance', () => ({
  createInstance: createInstanceMock,
}));

vi.mock('../memberModel', () => ({
  toMember: vi.fn((user) => ({ id: user.uid })),
}));

vi.mock('../firebase', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../firebase')>();
  return {
    ...actual,
    biometricEnrollCallable,
  };
});

describe('Signup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    routeMock.value.query = {};
    window.sessionStorage.clear();
    createUserWithEmailAndPasswordMock.mockResolvedValue({ user: { uid: 'new-user' } });
    createInstanceMock.mockResolvedValue(undefined);
    biometricEnrollCallable.mockResolvedValue({ data: { success: true } });
    vi.stubGlobal('navigator', {
      ...window.navigator,
      geolocation: {
        getCurrentPosition: (success: PositionCallback) => {
          success({
            coords: {
              latitude: 10,
              longitude: 20,
            },
          } as GeolocationPosition);
        },
      },
    });
  });

  it('enrolls the pending face biometric after account creation', async () => {
    window.sessionStorage.setItem(
      'pending-face-entry-biometric',
      JSON.stringify({
        imageData: 'data:image/jpeg;base64,pending',
        livenessAction: 'blink',
        capturedAt: Date.now(),
      })
    );

    const wrapper = mount(Signup);

    await wrapper.find('input[type="email"]').setValue('new@example.com');
    await wrapper.find('input[type="password"]').setValue('secret123');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(createUserWithEmailAndPasswordMock).toHaveBeenCalled();
    expect(biometricEnrollCallable).toHaveBeenCalledWith({
      imageData: 'data:image/jpeg;base64,pending',
      livenessAction: 'blink',
    });
    expect(window.sessionStorage.getItem('pending-face-entry-biometric')).toBeNull();
    expect(wrapper.text()).toContain('Sign up successful and face biometric enrolled.');
  });

  it('returns to onboarding after signup when requested', async () => {
    routeMock.value.query = { redirect: '/onboarding' };
    const wrapper = mount(Signup);

    await wrapper.find('input[type="email"]').setValue('new@example.com');
    await wrapper.find('input[type="password"]').setValue('secret123');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(replaceMock).toHaveBeenCalledWith('/onboarding');
  });
});