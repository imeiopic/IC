declare namespace google {
  namespace maps {
    type LatLngLiteral = { lat: number; lng: number };
    type LatLng = { lat: () => number; lng: () => number };
    type MapOptions = Record<string, any>;
    type MarkerOptions = Record<string, any>;
    type CircleOptions = Record<string, any>;
    type PolylineOptions = Record<string, any>;
    type GeocoderRequest = Record<string, any>;
    type GeocoderResult = { geometry: { location: LatLng | LatLngLiteral } };
    type StreetViewPanoramaOptions = Record<string, any>;
    type StreetViewSource = { OUTDOOR: string };
    type SymbolPath = { CIRCLE: string };
    type MapTypeId = { SATELLITE: string; ROADMAP: string; HYBRID: string; TERRAIN: string };
    type Animation = { DROP: string };
    type Size = { new (width: number, height: number): any };

    class Map {
      constructor(element: Element, options?: MapOptions);
      setCenter(latLng: LatLngLiteral): void;
      setZoom(zoom: number): void;
      fitBounds(bounds: unknown): void;
    }

    class Marker {
      constructor(options?: MarkerOptions);
      setMap(map: Map | null): void;
      setPosition(position: LatLngLiteral): void;
      setVisible(visible: boolean): void;
    }

    class InfoWindow {
      constructor(options?: Record<string, any>);
      setContent(content: string): void;
      open(map: Map, anchor?: unknown): void;
      close(): void;
    }

    class Geocoder {
      geocode(request: GeocoderRequest, callback: (results: GeocoderResult[], status: string) => void): void;
    }

    class StreetViewPanorama {
      constructor(element: Element, options?: StreetViewPanoramaOptions);
      setPosition(position: LatLngLiteral): void;
      getPosition(): LatLng;
    }

    class Circle {
      constructor(options?: CircleOptions);
    }

    class Polyline {
      constructor(options?: PolylineOptions);
    }

    const MapTypeId: MapTypeId;
    const SymbolPath: SymbolPath;
    const StreetViewSource: StreetViewSource;
    const Animation: Animation;
  }
}

declare global {
  interface Window {
    google: typeof google;
    initStreetView?: () => void;
  }
}

export {};
