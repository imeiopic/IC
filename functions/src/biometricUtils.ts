import * as crypto from 'crypto';

export const FACE_DESCRIPTOR_LENGTH = 128;
export const FACE_MATCH_THRESHOLD = 0.6;
export const MAX_FACE_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_FACE_IMAGE_DIMENSION = 4096;
export const MAX_FACE_MODEL_INPUT_DIMENSION = 1280;

export const isValidBiometricImageData = (imageData: string): boolean => {
  const match = imageData.trim().match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) {
    return false;
  }

  const [, imageType, encodedImage] = match;
  const image = Buffer.from(encodedImage, 'base64');
  if (image.length === 0 || image.length > MAX_FACE_IMAGE_BYTES) {
    return false;
  }

  if (imageType === 'jpeg') {
    return image.length >= 3 && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff;
  }
  if (imageType === 'png') {
    return image.length >= 8 && image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }

  return image.length >= 12 && image.toString('ascii', 0, 4) === 'RIFF' && image.toString('ascii', 8, 12) === 'WEBP';
};

export const decodeBiometricImageData = (imageData: string): Buffer => {
  if (!isValidBiometricImageData(imageData)) {
    throw new Error('A valid JPEG, PNG, or WebP face image under 5 MB is required.');
  }

  return Buffer.from(imageData.slice(imageData.indexOf(',') + 1), 'base64');
};

export const isValidFaceDescriptor = (value: unknown): value is number[] =>
  Array.isArray(value) &&
  value.length === FACE_DESCRIPTOR_LENGTH &&
  value.every((item) => typeof item === 'number' && Number.isFinite(item) && Math.abs(item) <= 1);

export const buildBiometricHashFromDescriptor = (descriptor: number[]): string =>
  crypto.createHash('sha256').update(JSON.stringify(descriptor)).digest('hex');

export const computeDescriptorDistance = (left: number[], right: number[]): number => {
  if (!isValidFaceDescriptor(left) || !isValidFaceDescriptor(right)) {
    return Number.POSITIVE_INFINITY;
  }

  let squaredDistance = 0;
  for (let index = 0; index < FACE_DESCRIPTOR_LENGTH; index += 1) {
    const difference = left[index] - right[index];
    squaredDistance += difference * difference;
  }

  return Math.sqrt(squaredDistance);
};

export const isDescriptorMatch = (
  left: number[],
  right: number[],
  threshold = FACE_MATCH_THRESHOLD,
): boolean => computeDescriptorDistance(left, right) <= threshold;
