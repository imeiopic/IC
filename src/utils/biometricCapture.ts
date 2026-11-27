export const buildBiometricStoragePath = (userId: string, fileName = '01.jpg') =>
  `users/${userId}/face-biometrics/${fileName}`;

export const buildBiometricLoginStoragePath = (userId: string) =>
  buildBiometricStoragePath(userId, 'login.jpg');

export const hashFaceImage = async (imageData: string): Promise<string> => {
  const encodedImage = imageData.includes(',') ? imageData.split(',')[1] : imageData;
  if (!encodedImage) {
    throw new Error('A valid face image is required to build the biometric hash.');
  }

  const binary = atob(encodedImage);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('WebCrypto is not available in this browser.');
  }

  const hashBuffer = await subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
};

export const isValidBiometricHash = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f\d]{64}$/i.test(value);
