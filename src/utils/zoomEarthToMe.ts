export interface ZoomEarthToMeProps {
  targetCoords?: [number, number] | null;
  clusterId?: string;
  lat?: number;
  lng?: number;
  nodeId?: string;
}

export interface ZoomTarget {
  lat: number;
  lng: number;
  nodeId: string;
}

const normalizeCoordinate = (value: number | undefined): number => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 0;
  }

  return value;
};

export const resolveZoomTarget = (props: ZoomEarthToMeProps): ZoomTarget => {
  if (Array.isArray(props.targetCoords) && props.targetCoords.length === 2) {
    const [lat, lng] = props.targetCoords;
    return {
      lat: normalizeCoordinate(lat),
      lng: normalizeCoordinate(lng),
      nodeId: props.clusterId ?? props.nodeId ?? 'default',
    };
  }

  return {
    lat: normalizeCoordinate(props.lat),
    lng: normalizeCoordinate(props.lng),
    nodeId: props.clusterId ?? props.nodeId ?? 'default',
  };
};
