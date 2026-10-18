import { hasActiveMyWorldAccess } from '@/utils/myWorldSession';

export type DeviceAccessStatus = 'trusted' | 'pending' | 'revoked' | 'error' | null | undefined;

export const requiresTrustedDeviceForRoute = (path: string) => {
  return path === '/myworld' || path === '/mydevices' || path === '/virtual' || path === '/ime/admin';
};

export const resolveDeviceAccessRedirect = (
  path: string,
  deviceStatus: DeviceAccessStatus,
  isAuthenticated: boolean,
) => {
  if (!isAuthenticated) {
    return null;
  }

  if (!requiresTrustedDeviceForRoute(path)) {
    return null;
  }

  if (path === '/myworld' && !hasActiveMyWorldAccess()) {
    return {
      name: 'DeviceAccess',
      query: {
        status: 'pending',
        redirect: path,
      },
    };
  }

  if (deviceStatus === 'pending' || deviceStatus === 'revoked') {
    return {
      name: 'DeviceAccess',
      query: {
        status: deviceStatus,
        redirect: path,
      },
    };
  }

  return null;
};