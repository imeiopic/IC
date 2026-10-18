import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeviceManagement } from './useDeviceManagement';

const { registerUserDeviceCallable, listUserDevicesCallable, updateUserDeviceStatusCallable } = vi.hoisted(() => ({
  registerUserDeviceCallable: vi.fn(),
  listUserDevicesCallable: vi.fn(),
  updateUserDeviceStatusCallable: vi.fn(),
}));

vi.mock('@/firebase', () => ({
  registerUserDeviceCallable,
  listUserDevicesCallable,
  updateUserDeviceStatusCallable,
}));

vi.mock('@/utils/deviceFingerprint', () => ({
  describeCurrentDevice: vi.fn(async () => ({
    deviceId: 'device-1',
    label: 'Test Browser',
    fingerprintHash: 'hash-1',
    metadata: {
      userAgent: 'agent',
      language: 'en-US',
      platform: 'Linux',
      timezone: 'UTC',
      vendor: 'Vendor',
      screen: '100x100',
    },
  })),
}));

describe('useDeviceManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listUserDevicesCallable.mockResolvedValue({
      data: {
        devices: [
          {
            deviceId: 'device-1',
            label: 'Test Browser',
            fingerprintHash: 'hash-1',
            status: 'pending',
            metadata: { platform: 'Linux', language: 'en-US' },
          },
        ],
      },
    });
  });

  it('registers the current device and surfaces pending approval state for new devices', async () => {
    registerUserDeviceCallable.mockResolvedValue({
      data: {
        success: true,
        isNewDevice: true,
        requiresApproval: true,
        message: 'New device detected.',
        device: {
          deviceId: 'device-1',
          label: 'Test Browser',
          fingerprintHash: 'hash-1',
          status: 'pending',
        },
      },
    });

    const manager = useDeviceManagement();
    const result = await manager.registerCurrentDevice(true);

    expect(registerUserDeviceCallable).toHaveBeenCalled();
    expect(result.requiresApproval).toBe(true);
    expect(manager.currentDeviceStatus.value).toBe('pending');
    expect(manager.devices.value).toHaveLength(1);
  });

  it('updates device status and refreshes the device list', async () => {
    updateUserDeviceStatusCallable.mockResolvedValue({ data: { success: true } });
    const manager = useDeviceManagement();

    await manager.trustDevice('device-1');

    expect(updateUserDeviceStatusCallable).toHaveBeenCalledWith({ deviceId: 'device-1', status: 'trusted' });
    expect(listUserDevicesCallable).toHaveBeenCalled();
  });
});