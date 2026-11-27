import { importLibrary, setOptions } from '@googlemaps/js-api-loader';

declare global {
  interface Window {
    google?: any;
    initStreetView?: () => void;
  }
}

let googleMapsPromise: Promise<void> | null = null;

export function getGoogleMapsApiKey(): string {
  return import.meta.env.VITE_GOOGLE_MAPS_API_KEY || import.meta.env.VITE_GOOGLE_API_KEY || '';
}

export async function ensureGoogleMapsLoaded(libraries: string[] = ['places', 'geometry']): Promise<boolean> {
  if (typeof window === 'undefined') {
    throw new Error('Google Maps can only be loaded in the browser.');
  }

  const hasMapConstructor = () => !!window.google?.maps?.Map;

  if (hasMapConstructor()) {
    return true;
  }

  if (window.google?.maps && !hasMapConstructor()) {
    console.warn('[GoogleMaps] Partial Maps SDK detected; resetting loader state and retrying.');
    googleMapsPromise = null;
    window.google.maps = {};
  }

  if (!googleMapsPromise) {
    const apiKey = getGoogleMapsApiKey();
    if (!apiKey) {
      return false;
    }

    setOptions({
      key: apiKey,
      v: 'weekly',
      libraries,
    });

    googleMapsPromise = importLibrary('maps').then(() => {
      if (!hasMapConstructor()) {
        throw new Error('Google Maps SDK loaded without a Map constructor.');
      }
      return true;
    }).catch((error) => {
      googleMapsPromise = null;
      console.warn('[GoogleMaps] Failed to load Maps SDK:', error);
      throw error;
    });
  }

  try {
    await googleMapsPromise;
    return hasMapConstructor();
  } catch {
    googleMapsPromise = null;
    return false;
  }
}
