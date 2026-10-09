export type CameraMode = 'selfie' | 'qr';

export function pickVideoConstraints(mode: CameraMode, devices: MediaDeviceInfo[] = []): MediaTrackConstraints {
  const preferredFacingMode = mode === 'selfie' ? 'user' : 'environment';

  const frontCamera = devices.find((device) => {
    const label = device.label.toLowerCase();
    return label.includes('front') || label.includes('user') || label.includes('face');
  });

  const backCamera = devices.find((device) => {
    const label = device.label.toLowerCase();
    return label.includes('back') || label.includes('environment') || label.includes('rear');
  });

  const selected = mode === 'selfie' ? frontCamera ?? backCamera : backCamera ?? frontCamera;

  if (selected) {
    return { deviceId: { exact: selected.deviceId } };
  }

  return { facingMode: preferredFacingMode };
}
