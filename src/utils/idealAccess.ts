export type Vec3 = {
  x: number;
  y: number;
  z: number;
};

export type IdealInstance = {
  id: string;
  position: Vec3;
  isAuthenticated: boolean;
  isConnected: boolean;
  trustedByEntity?: boolean;
};

export type IdealEntity = {
  id: string;
  minBound: Vec3;
  maxBound: Vec3;
  menuEnabled: boolean;
  allowedInstanceIds: string[];
};

export const insideBox = (point: Vec3, min: Vec3, max: Vec3): boolean =>
  point.x >= min.x && point.x <= max.x &&
  point.y >= min.y && point.y <= max.y &&
  point.z >= min.z && point.z <= max.z;

export const canAccessEntityMenu = (
  instance: IdealInstance,
  entity: IdealEntity
): boolean => {
  const insideSpatialVolume = insideBox(
    instance.position,
    entity.minBound,
    entity.maxBound,
  );

  const identityAuthorized =
    instance.isAuthenticated &&
    instance.isConnected &&
    (instance.trustedByEntity ?? true);

  const entityAllowsAccess =
    entity.menuEnabled &&
    (
      entity.allowedInstanceIds.length === 0 ||
      entity.allowedInstanceIds.includes(instance.id)
    );

  return insideSpatialVolume && identityAuthorized && entityAllowsAccess;
};
