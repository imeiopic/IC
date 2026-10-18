export const isValidFaceDescriptor = (value: unknown): value is number[] =>
  Array.isArray(value) &&
  value.length === 128 &&
  value.every((item) => typeof item === 'number' && Number.isFinite(item) && Math.abs(item) <= 1);

export const isReturningOnboardingUser = (profile: Record<string, unknown> | null | undefined): boolean => {
  if (!profile) {
    return false;
  }

  return Boolean(
    profile.biometricEnrolled ||
    profile.biometricVerified ||
    profile.status === 'Grounded_Node' ||
    isValidFaceDescriptor(profile.biometricDescriptor),
  );
};
