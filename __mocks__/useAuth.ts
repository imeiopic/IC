import { ref } from 'vue';
import { vi } from 'vitest';

export const mockUser = ref<any | null>(null);
export const mockIsLoading = ref(false);
export const mockError = ref<string | null>(null);

export const mockSignIn = vi.fn(async (email: string, password: string) => {
  mockIsLoading.value = true;
  mockError.value = null;

  await new Promise<void>((resolve) => setTimeout(resolve, 10));

  if (email === 'wrong@example.com' || password === 'wrongpassword') {
    mockError.value = 'Invalid credentials';
    mockUser.value = null;
    mockIsLoading.value = false;
    return { success: false, error: 'Invalid credentials' };
  }

  mockUser.value = { uid: 'user123', email, displayName: 'Test User' };
  mockIsLoading.value = false;
  return { success: true };
});

export const mockSignOutUser = vi.fn(async () => {
  mockIsLoading.value = true;
  await new Promise<void>((resolve) => setTimeout(resolve, 10));
  mockUser.value = null;
  mockIsLoading.value = false;
  return { success: true };
});

export const mockResetPassword = vi.fn(async () => ({ success: true, message: 'Password reset email sent.' }));
export const mockAuthInitialized = vi.fn(async () => mockUser.value);
export const mockClearError = vi.fn(() => {
  mockError.value = null;
});

export const resetAuthMocks = () => {
  mockUser.value = null;
  mockIsLoading.value = false;
  mockError.value = null;
  mockSignIn.mockClear();
  mockSignOutUser.mockClear();
  mockResetPassword.mockClear();
  mockAuthInitialized.mockClear();
  mockClearError.mockClear();
};

export function useAuth() {
  return {
    user: mockUser,
    isLoading: mockIsLoading,
    error: mockError,
    signIn: mockSignIn,
    signOutUser: mockSignOutUser,
    resetPassword: mockResetPassword,
    authInitialized: mockAuthInitialized,
    clearError: mockClearError,
  };
}
