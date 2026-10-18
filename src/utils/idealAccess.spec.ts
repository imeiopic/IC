import { describe, expect, it } from 'vitest';
import { canAccessEntityMenu } from './idealAccess';

describe('idealAccess', () => {
  it('allows menu access when the instance is inside the entity volume and authenticated', () => {
    const result = canAccessEntityMenu(
      {
        id: 'instance-42',
        position: { x: 12, y: 8, z: 5 },
        isAuthenticated: true,
        isConnected: true,
        trustedByEntity: true,
      },
      {
        id: 'entity-7',
        minBound: { x: 10, y: 0, z: 0 },
        maxBound: { x: 20, y: 10, z: 10 },
        menuEnabled: true,
        allowedInstanceIds: ['instance-42'],
      },
    );

    expect(result).toBe(true);
  });

  it('denies menu access when the instance is outside the entity volume', () => {
    const result = canAccessEntityMenu(
      {
        id: 'instance-99',
        position: { x: 40, y: 10, z: 5 },
        isAuthenticated: true,
        isConnected: true,
        trustedByEntity: true,
      },
      {
        id: 'entity-7',
        minBound: { x: 10, y: 0, z: 0 },
        maxBound: { x: 20, y: 10, z: 10 },
        menuEnabled: true,
        allowedInstanceIds: ['instance-99'],
      },
    );

    expect(result).toBe(false);
  });

  it('denies menu access when the handshake is not active', () => {
    const result = canAccessEntityMenu(
      {
        id: 'instance-77',
        position: { x: 12, y: 8, z: 5 },
        isAuthenticated: true,
        isConnected: false,
        trustedByEntity: true,
      },
      {
        id: 'entity-7',
        minBound: { x: 10, y: 0, z: 0 },
        maxBound: { x: 20, y: 10, z: 10 },
        menuEnabled: true,
        allowedInstanceIds: ['instance-77'],
      },
    );

    expect(result).toBe(false);
  });
});
