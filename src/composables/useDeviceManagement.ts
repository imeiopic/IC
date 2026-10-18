import { computed, ref } from 'vue';
import {
  listUserDevicesCallable,
  registerUserDeviceCallable,
  updateUserDeviceStatusCallable,
} from '@/firebase';
import { describeCurrentDevice, type DeviceFingerprintMetadata } from '@/utils/deviceFingerprint';

export type ManagedDeviceStatus = 'trusted' | 'pending' | 'revoked';

export interface ManagedDevice {
  deviceId: string;
  label: string;
  fingerprintHash: string;
  status: ManagedDeviceStatus;
  metadata?: DeviceFingerprintMetadata;
  createdAt?: unknown;
  firstSeenAt?: unknown;
  lastSeenAt?: unknown;
  trustedAt?: unknown;
  revokedAt?: unknown;
}

interface DeviceRegistrationResult {
  success: boolean;
  isNewDevice?: boolean;
  requiresApproval?: boolean;
  message?: string;
  device?: ManagedDevice;
}

const devices = ref<ManagedDevice[]>([]);
const isLoadingDevices = ref(false);
const deviceManagementError = ref('');
const currentDevice = ref<ManagedDevice | null>(null);
const currentDeviceMessage = ref('');

let registerInFlight: Promise<DeviceRegistrationResult> | null = null;
let lastRegistrationKey: string | null = null;

const listDevices = async () => {
  isLoadingDevices.value = true;
  deviceManagementError.value = '';
  try {
    const response = await listUserDevicesCallable();
    const result = response.data as { success?: boolean; devices?: ManagedDevice[] };
    devices.value = Array.isArray(result.devices) ? result.devices : [];
    if (currentDevice.value) {
      currentDevice.value = devices.value.find((entry) => entry.deviceId === currentDevice.value?.deviceId) || currentDevice.value;
    }
    return devices.value;
  } catch (error: any) {
    deviceManagementError.value = error?.message || 'Unable to load device records.';
    return [];
  } finally {
    isLoadingDevices.value = false;
  }
};

const registerCurrentDevice = async (force = false) => {
  if (registerInFlight && !force) {
    return registerInFlight;
  }

  registerInFlight = (async () => {
    const descriptor = await describeCurrentDevice();
    const registrationKey = `${descriptor.deviceId}:${descriptor.fingerprintHash}`;
    if (!force && lastRegistrationKey === registrationKey && currentDevice.value) {
      return {
        success: true,
        message: currentDeviceMessage.value,
        device: currentDevice.value,
      } satisfies DeviceRegistrationResult;
    }

    const response = await registerUserDeviceCallable(descriptor);
    const result = response.data as DeviceRegistrationResult;
    currentDevice.value = result.device || null;
    currentDeviceMessage.value = result.message || '';
    lastRegistrationKey = registrationKey;
    await listDevices();
    return result;
  })();

  try {
    return await registerInFlight;
  } catch (error: any) {
    deviceManagementError.value = error?.message || 'Unable to register current device.';
    throw error;
  } finally {
    registerInFlight = null;
  }
};

const updateDeviceStatus = async (deviceId: string, status: ManagedDeviceStatus) => {
  deviceManagementError.value = '';
  await updateUserDeviceStatusCallable({ deviceId, status });
  await listDevices();
  if (currentDevice.value?.deviceId === deviceId) {
    currentDevice.value = devices.value.find((entry) => entry.deviceId === deviceId) || currentDevice.value;
  }
};

export function useDeviceManagement() {
  const pendingDevices = computed(() => devices.value.filter((entry) => entry.status === 'pending'));
  const trustedDevices = computed(() => devices.value.filter((entry) => entry.status === 'trusted'));
  const revokedDevices = computed(() => devices.value.filter((entry) => entry.status === 'revoked'));
  const currentDeviceStatus = computed(() => currentDevice.value?.status || null);
  const currentDeviceRequiresApproval = computed(() => currentDeviceStatus.value === 'pending');
  const currentDeviceIsRevoked = computed(() => currentDeviceStatus.value === 'revoked');

  return {
    devices,
    pendingDevices,
    trustedDevices,
    revokedDevices,
    currentDevice,
    currentDeviceStatus,
    currentDeviceRequiresApproval,
    currentDeviceIsRevoked,
    currentDeviceMessage,
    isLoadingDevices,
    deviceManagementError,
    listDevices,
    registerCurrentDevice,
    trustDevice: (deviceId: string) => updateDeviceStatus(deviceId, 'trusted'),
    revokeDevice: (deviceId: string) => updateDeviceStatus(deviceId, 'revoked'),
    markDevicePending: (deviceId: string) => updateDeviceStatus(deviceId, 'pending'),
  };
}