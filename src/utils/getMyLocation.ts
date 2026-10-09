export interface NodeLocation {
  city: string;
  region: string;
  lat: number;
  lng: number;
  locality: string;
}

let cachedLocation: NodeLocation | null = null;

/**
 * Resolves node positioning using Google Maps Geocoding API when available.
 * Falls back gracefully when geolocation or an API key is unavailable.
 */
export const getMyLocation = async (apiKey?: string): Promise<NodeLocation> => {
  if (cachedLocation) return cachedLocation;

  try {
    if (!navigator.geolocation) {
      throw new Error('GEOLOCATION_UNAVAILABLE');
    }

    const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 5000
      });
    });

    const { latitude, longitude } = pos.coords;

    if (apiKey) {
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
        );
        const data = await response.json();

        if (data.status === 'OK' && data.results?.length) {
          const components = data.results[0].address_components;
          const findType = (type: string) => components.find((c: any) => c.types.includes(type))?.long_name;

          cachedLocation = {
            city: findType('locality') || findType('postal_town') || 'UNKNOWN',
            region: findType('administrative_area_level_1') || 'UNKNOWN',
            lat: latitude,
            lng: longitude,
            locality: `${findType('country') || 'GLB'}:${(findType('locality') || 'NODE').toUpperCase()}`
          };

          return cachedLocation;
        }
      } catch (geocodeError) {
        console.warn('Google Maps geocoding unavailable, using fallback location.', geocodeError);
      }
    }

    cachedLocation = {
      city: 'UNKNOWN',
      region: 'UNKNOWN',
      lat: latitude,
      lng: longitude,
      locality: `GLB:${latitude.toFixed(2)}:${longitude.toFixed(2)}`
    };

    return cachedLocation;
  } catch (err) {
    console.warn('Location lookup degraded gracefully:', err);
    return {
      city: 'UNKNOWN',
      region: 'UNKNOWN',
      lat: 0,
      lng: 0,
      locality: 'GLB:UNKNOWN'
    };
  }
};