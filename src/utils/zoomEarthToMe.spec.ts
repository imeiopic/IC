import { describe, expect, it } from 'vitest';
import { resolveZoomTarget } from './zoomEarthToMe';

describe('resolveZoomTarget', () => {
  it('prefers targetCoords when provided', () => {
    expect(resolveZoomTarget({ targetCoords: [12.3, 45.6], clusterId: 'cluster-1' })).toEqual({
      lat: 12.3,
      lng: 45.6,
      nodeId: 'cluster-1',
    });
  });

  it('falls back to lat/lng props and a default node id', () => {
    expect(resolveZoomTarget({ lat: 1, lng: 2 })).toEqual({
      lat: 1,
      lng: 2,
      nodeId: 'default',
    });
  });
});
