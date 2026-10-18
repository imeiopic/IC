export const buildBiometricStoragePath = (userId: string, fileName = '01.jpg') =>
  `users/${userId}/face-biometrics/${fileName}`;

export const buildBiometricLoginStoragePath = (userId: string) =>
  buildBiometricStoragePath(userId, 'login.jpg');

export const isValidBiometricHash = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f\d]{64}$/i.test(value);
