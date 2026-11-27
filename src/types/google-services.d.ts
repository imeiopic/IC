declare namespace google {
  namespace maps {
    type MapTypeIdValue = string;
    type LatLngLike = unknown;

    const MapTypeId: {
      ROADMAP: MapTypeIdValue;
      SATELLITE: MapTypeIdValue;
      HYBRID: MapTypeIdValue;
      TERRAIN: MapTypeIdValue;
    };

    const StreetViewSource: {
      OUTDOOR: string;
    };

    const SymbolPath: {
      CIRCLE: string;
    };

    class Map {
      constructor(mapDiv: HTMLElement, opts?: Record<string, unknown>);
      setCenter(latLng: LatLngLike): void;
      setZoom(zoom: number): void;
      setMapTypeId(typeId: MapTypeIdValue): void;
      fitBounds(bounds: LatLngLike): void;
      setOptions(options: Record<string, unknown>): void;
    }

    class Marker {
      constructor(options?: Record<string, unknown>);
      setMap(map: Map | null): void;
      setPosition(position: LatLngLike): void;
      setVisible(visible: boolean): void;
      setIcon(icon: unknown): void;
    }

    class InfoWindow {
      constructor(options?: Record<string, unknown>);
      open(map: Map, anchor?: unknown): void;
      close(): void;
      setContent(content: string | Element | Node): void;
    }

    class Geocoder {
      geocode(request: Record<string, unknown>, callback: (results: unknown[], status: string) => void): void;
    }

    class StreetViewPanorama {
      constructor(container: Element, opts?: Record<string, unknown>);
      setPosition(latLng: LatLngLike): void;
      setPov(pov: Record<string, unknown>): void;
      setVisible(visible: boolean): void;
    }

    class Circle {
      constructor(options?: Record<string, unknown>);
      setMap(map: Map | null): void;
      setCenter(center: LatLngLike): void;
      setRadius(radius: number): void;
    }

    class Polyline {
      constructor(options?: Record<string, unknown>);
      setMap(map: Map | null): void;
      setPath(path: LatLngLike[]): void;
    }

    class Size {
      constructor(width: number, height: number, widthUnit?: string, heightUnit?: string);
    }

    class LatLng {
      constructor(lat: number, lng: number);
      lat(): number;
      lng(): number;
    }
  }
}

declare global {
  interface Window {
    google?: {
      maps?: unknown;
    };
  }
}

export {};
