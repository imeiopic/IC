// src/composables/useGoogleMaps.ts
import { Loader } from '@googlemaps/js-api-loader';

export const useGoogleMaps = (apiKey: string) => {
  const loader = new Loader({
    apiKey,
    version: 'weekly',
    libraries: ['places', 'geometry']
  });

  return { loader };
};