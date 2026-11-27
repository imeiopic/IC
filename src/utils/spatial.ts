/**
 * VRELocalityData: Represents a specific grounded reality node.
 */
export interface VRELocalityData {
  displayString: string;
  lat: number;
  lng: number;
  region: string;
}

/**
 * Registry of VRE localities.
 * This can be fetched from Firebase in a production environment
 * to allow for dynamic mesh expansion.
 */
export const VRE_LOCALITIES: VRELocalityData[] = [
  { displayString: 'CLE_US - Downtown', lat: 41.4993, lng: -81.6944, region: 'North America' },
  { displayString: 'NYC_US - Manhattan', lat: 40.7128, lng: -74.006, region: 'North America' },
  { displayString: 'TOK_JP - Shibuya', lat: 35.6617, lng: 139.704, region: 'Asia' },
  { displayString: 'LON_UK - Westminster', lat: 51.4975, lng: -0.1357, region: 'Europe' }
];

/**
 * Utility to parse a display string into its constituent parts.
 * Helps in updating UI components consistently when a VRE locality is selected.
 */
export const parseVRELocality = (displayString: string) => {
  const parts = displayString.split(' - ');
  return {
    code: parts[0] || 'UNKNOWN',
    cityName: parts[1] || 'Unknown Location'
  };
};
