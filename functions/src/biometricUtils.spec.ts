import { describe, expect, it } from 'vitest';
import {
  buildBiometricHashFromDescriptor,
  computeDescriptorDistance,
  FACE_DESCRIPTOR_LENGTH,
  isDescriptorMatch,
  isValidFaceDescriptor,
} from './biometricUtils';

const descriptor = (value: number) => Array(FACE_DESCRIPTOR_LENGTH).fill(value);

describe('face descriptor matching', () => {
  it('accepts finite 128-value face descriptors', () => {
    expect(isValidFaceDescriptor(descriptor(0.01))).toBe(true);
    expect(isValidFaceDescriptor([0.01, 0.02])).toBe(false);
    expect(isValidFaceDescriptor(descriptor(Number.NaN))).toBe(false);
  });

  it('compares embeddings with Euclidean distance and the recognition threshold', () => {
    expect(computeDescriptorDistance(descriptor(0), descriptor(0))).toBe(0);
    expect(isDescriptorMatch(descriptor(0), descriptor(0.01))).toBe(true);
    expect(isDescriptorMatch(descriptor(0), descriptor(0.1))).toBe(false);
    expect(computeDescriptorDistance([0], descriptor(0))).toBe(Number.POSITIVE_INFINITY);
  });

  it('returns a stable SHA-256 digest for an embedding, not a source image', () => {
    expect(buildBiometricHashFromDescriptor(descriptor(0.01))).toMatch(/^[a-f\d]{64}$/);
    expect(buildBiometricHashFromDescriptor(descriptor(0.01))).toBe(
      buildBiometricHashFromDescriptor(descriptor(0.01)),
    );
  });
});
