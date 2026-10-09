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

export async function ensureGoogleMapsLoaded(libraries: string[] = ['places', 'geometry']): Promise<void> {
  if (typeof window === 'undefined') {
    throw new Error('Google Maps can only be loaded in the browser.');
  }

  if (window.google?.maps) {
    return;
  }

  if (!googleMapsPromise) {
    const apiKey = getGoogleMapsApiKey();
    if (!apiKey) {
      console.warn('[GoogleMaps] No API key configured; skipping Maps initialization.');
      return;
    }

    setOptions({
      key: apiKey,
      v: 'weekly',
      libraries,
    });

    googleMapsPromise = importLibrary('maps').then(() => {
      if (!window.google?.maps) {
        throw new Error('Google Maps failed to initialize.');
      }
    }).catch((error) => {
      console.warn('[GoogleMaps] Failed to load Maps SDK:', error);
      throw error;
    });
  }

  await googleMapsPromise;
}
