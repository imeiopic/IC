export interface GroundingLocation {
  city: string;
  region: string;
  lat: number;
  lng: number;
  locality: string;
}

export interface GroundingConnectionState {
  supported: boolean;
  available?: boolean;
  status?: string;
  networkType?: string;
  local?: boolean;
  downlink?: number;
}

export interface GroundingPulseState {
  location?: GroundingConnectionState;
  bluetooth?: GroundingConnectionState;
  wifi?: GroundingConnectionState;
  selfGroundingPurchased?: boolean;
  role?: 'PERSONAL_IDENTITY' | 'BUSINESS_REPRESENTATIVE';
  businessEntityName?: string;
  authority?: 'SELF_GROUNDED' | 'AUTHORIZED_OPERATOR' | 'OWNER' | 'PENDING_AUTHORIZATION';
}

export const formatLocationLabel = (location?: GroundingLocation | null): string => {
  if (!location) return 'UNKNOWN, UNKNOWN';
  const city = location.city || 'UNKNOWN';
  const region = location.region || 'UNKNOWN';
  return `${city}, ${region}`;
};

export const buildConnectionPulseSummary = (state: GroundingPulseState = {}) => ({
  bluetooth: state.bluetooth?.available ? 'BLUETOOTH_READY' : 'BLUETOOTH_UNAVAILABLE',
  wifi: state.wifi?.local ? 'WIFI_CONNECTED' : state.wifi?.online ? 'NETWORK_ONLINE' : 'NETWORK_OFFLINE',
  selfGrounding: state.selfGroundingPurchased ? 'SELF_GROUNDING_PURCHASED' : 'SELF_GROUNDING_PENDING',
});

export const buildGroundingContextSummary = (state: GroundingPulseState = {}) => {
  const role = state.role === 'BUSINESS_REPRESENTATIVE' ? 'BUSINESS_REPRESENTATIVE' : 'PERSONAL_IDENTITY';
  const authority = state.authority || (state.role === 'BUSINESS_REPRESENTATIVE' ? 'PENDING_AUTHORIZATION' : 'SELF_GROUNDED');
  const businessLabel = state.businessEntityName ? ` ${state.businessEntityName}` : '';
  return `${role}${businessLabel ? ` FOR${businessLabel}` : ''} | ${authority} | ${buildConnectionPulseSummary(state).selfGrounding}`;
};
