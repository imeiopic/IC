import { describe, expect, it } from 'vitest';
import { pickVideoConstraints } from './camera';

describe('pickVideoConstraints', () => {
  it('prefers the front camera for selfie capture when multiple cameras are available', () => {
    const devices = [
      { kind: 'videoinput', deviceId: 'front-camera', label: 'FaceTime HD Camera (Front)' },
      { kind: 'videoinput', deviceId: 'back-camera', label: 'Back Camera' },
    ] as unknown as MediaDeviceInfo[];

    expect(pickVideoConstraints('selfie', devices)).toEqual({ deviceId: { exact: 'front-camera' } });
  });

  it('prefers the back camera for QR capture when multiple cameras are available', () => {
    const devices = [
      { kind: 'videoinput', deviceId: 'front-camera', label: 'FaceTime HD Camera (Front)' },
      { kind: 'videoinput', deviceId: 'back-camera', label: 'Back Camera' },
    ] as unknown as MediaDeviceInfo[];

    expect(pickVideoConstraints('qr', devices)).toEqual({ deviceId: { exact: 'back-camera' } });
  });

  it('falls back to a generic constraint when no camera devices are available', () => {
    expect(pickVideoConstraints('selfie', [])).toEqual({ facingMode: 'user' });
    expect(pickVideoConstraints('qr', [])).toEqual({ facingMode: 'environment' });
  });
});
