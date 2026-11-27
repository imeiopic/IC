import { describe, it, expect, vi, beforeEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import Signup from './Signup.vue';

const {
  signInWithCustomTokenMock,
  signInWithPopupMock,
  OAuthProviderMock,
  createInstanceMock,
  biometricRegisterCallable,
  routeMock,
  replaceMock,
  pushMock,
} = vi.hoisted(() => ({
  signInWithCustomTokenMock: vi.fn(),
  signInWithPopupMock: vi.fn(),
  OAuthProviderMock: vi.fn(function OAuthProvider(providerId: string) {
    this.providerId = providerId;
    this.setCustomParameters = vi.fn();
  }),
  createInstanceMock: vi.fn(),
  biometricRegisterCallable: vi.fn(),
  routeMock: { value: { path: '/signup', query: {} as Record<string, string> } },
  replaceMock: vi.fn(),
  pushMock: vi.fn(),
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ currentRoute: routeMock, replace: replaceMock, push: pushMock }),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({})),
  onAuthStateChanged: vi.fn(),
  signInWithCustomToken: signInWithCustomTokenMock,
  signInWithRedirect: vi.fn(),
  GoogleAuthProvider: vi.fn(function GoogleAuthProvider() {
    this.setCustomParameters = vi.fn();
  }),
  OAuthProvider: OAuthProviderMock,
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
    biometricRegisterCallable,
  };
});

describe('Signup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    routeMock.value.query = {};
    window.sessionStorage.clear();
    signInWithCustomTokenMock.mockResolvedValue({ user: { uid: 'new-user' } });
    createInstanceMock.mockResolvedValue(undefined);
    biometricRegisterCallable.mockResolvedValue({ data: { customToken: 'token-123' } });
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

  const storePendingBiometric = () =>
    window.sessionStorage.setItem(
      'pending-face-entry-biometric',
      JSON.stringify({
        imageData: 'data:image/jpeg;base64,pending',
        livenessAction: 'blink',
        capturedAt: Date.now(),
      })
    );

  it('registers with the pending face biometric and full name', async () => {
    storePendingBiometric();

    const wrapper = mount(Signup);

    await wrapper.find('#fullName').setValue('Ada Lovelace');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(biometricRegisterCallable).toHaveBeenCalledWith({
      imageData: 'data:image/jpeg;base64,pending',
      livenessAction: 'blink',
      fullName: 'Ada Lovelace',
    });
    expect(signInWithCustomTokenMock).toHaveBeenCalledWith(expect.anything(), 'token-123');
    expect(window.sessionStorage.getItem('pending-face-entry-biometric')).toBeNull();
  });

  it('requires a captured face biometric', async () => {
    const wrapper = mount(Signup);

    await wrapper.find('#fullName').setValue('Ada Lovelace');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(biometricRegisterCallable).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('Capture your face biometric');
  });

  it('allows continuing with Google while biometric verification remains pending', async () => {
    signInWithPopupMock.mockResolvedValue({
      user: {
        uid: 'google-user',
        displayName: 'Ada Lovelace',
        email: 'ada@example.com',
      },
    });

    const wrapper = mount(Signup);

    const googleButton = wrapper.findAll('button').find((button) => button.text().includes('Continue with Google'));
    expect(googleButton).toBeTruthy();
    await googleButton!.trigger('click');
    await flushPromises();

    expect(signInWithPopupMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(window.sessionStorage.getItem('pending-provider-biometric-auth') || '{}')).toMatchObject({
      provider: 'google',
      status: 'pending_biometric_verification',
      uid: 'google-user',
      email: 'ada@example.com',
    });
    expect(wrapper.text()).toContain('Biometric verification remains pending');
  });

  it('returns to onboarding after signup when requested', async () => {
    routeMock.value.query = { redirect: '/onboarding' };
    storePendingBiometric();
    const wrapper = mount(Signup);

    await wrapper.find('#fullName').setValue('Ada Lovelace');
    await wrapper.find('form').trigger('submit.prevent');
    await flushPromises();

    expect(replaceMock).toHaveBeenCalledWith('/onboarding');
  });
});