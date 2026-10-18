import { describe, expect, it } from 'vitest';
import { grantMyWorldAccess, hasActiveMyWorldAccess, clearMyWorldAccess } from '@/utils/myWorldSession';
import { resolveDeviceAccessRedirect, requiresTrustedDeviceForRoute } from './deviceAccess';

describe('device access routing', () => {
  it('marks selected protected routes as trusted-device routes', () => {
    expect(requiresTrustedDeviceForRoute('/myworld')).toBe(true);
    expect(requiresTrustedDeviceForRoute('/mydevices')).toBe(true);
    expect(requiresTrustedDeviceForRoute('/virtual')).toBe(true);
    expect(requiresTrustedDeviceForRoute('/ime/admin')).toBe(true);
    expect(requiresTrustedDeviceForRoute('/entity')).toBe(false);
  });

  it('redirects pending devices away from trusted-device routes', () => {
    expect(resolveDeviceAccessRedirect('/myworld', 'pending', true)).toEqual({
      name: 'DeviceAccess',
      query: {
        status: 'pending',
        redirect: '/myworld',
      },
    });
  });

  it('redirects revoked devices away from trusted-device routes', () => {
    expect(resolveDeviceAccessRedirect('/ime/admin', 'revoked', true)).toEqual({
      name: 'DeviceAccess',
      query: {
        status: 'revoked',
        redirect: '/ime/admin',
      },
    });
  });

  it('requires an active MyWorld session for trusted-device routes', () => {
    clearMyWorldAccess();
    expect(resolveDeviceAccessRedirect('/myworld', 'trusted', true)).toEqual({
      name: 'DeviceAccess',
      query: {
        status: 'pending',
        redirect: '/myworld',
      },
    });

    grantMyWorldAccess(60 * 1000);
    expect(resolveDeviceAccessRedirect('/myworld', 'trusted', true)).toBeNull();
    expect(resolveDeviceAccessRedirect('/about', 'pending', true)).toBeNull();
    expect(resolveDeviceAccessRedirect('/myworld', 'pending', false)).toBeNull();
    clearMyWorldAccess();
  });

  it('grants a short-lived MyWorld redirect session and expires it safely', () => {
    clearMyWorldAccess();
    expect(hasActiveMyWorldAccess()).toBe(false);

    grantMyWorldAccess(60 * 1000);
    expect(hasActiveMyWorldAccess(Date.now() + 30_000)).toBe(true);
    expect(hasActiveMyWorldAccess(Date.now() + 61_000)).toBe(false);

    clearMyWorldAccess();
  });
});