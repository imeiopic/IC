import { describe, it, expect, vi, beforeEach } from 'vitest';
import { nextTick } from 'vue';

const { mockOnAuthStateChanged, mockAuth, mockFirebaseUser } = vi.hoisted(() => ({
  mockOnAuthStateChanged: vi.fn(),
  mockAuth: { currentUser: null },
  mockFirebaseUser: {
    uid: 'user-123',
    email: 'ada@example.com',
    displayName: 'Ada',
  },
}));

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: mockOnAuthStateChanged,
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
}));

vi.mock('./firebase', () => ({
  auth: mockAuth,
}));

describe('useAuth legacy composable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.currentUser = null;
    mockOnAuthStateChanged.mockImplementation((_authInstance, callback) => {
      callback(mockFirebaseUser as any);
      return vi.fn();
    });
  });

  it('initializes the current user from auth state so biometric uploads can proceed', async () => {
    const { useAuth } = await import('./useAuth');
    const { user } = useAuth();

    await nextTick();

    expect(user.value?.uid).toBe('user-123');
    expect(user.value?.email).toBe('ada@example.com');
  });
});
