export interface HomeActionConfigItem {
  label: string;
  route: string;
  icon: string;
}

export interface HomeContentConfig {
  hero: {
    title: string;
    subtitle: string;
  };
  labels: {
    primaryAuthenticated: string;
    primaryGuest: string;
    completeSighting: string;
    manifesto: string;
  };
  statusLabels: {
    systemState: string;
    sightingOrigin: string;
    activationDate: string;
  };
  bootLabels: {
    authenticated: string;
    standby: string;
    unknown: string;
    unknownNode: string;
    active: string;
    pending: string;
    complete: string;
  };
  bootLineTemplates: {
    sighting: string;
    protocol: string;
    resonance: string;
    equity: string;
    complete: string;
  };
  actions: HomeActionConfigItem[];
}

export const homeContentConfig: HomeContentConfig = {
  hero: {
    title: 'IOPIC',
    subtitle: 'The 16-Thread Reality Manifest',
  },
  labels: {
    primaryAuthenticated: 'ENTER_VIRTUAL_REALITY',
    primaryGuest: 'INITIATE_GROUNDING',
    completeSighting: 'COMPLETE_SIGHTING',
    manifesto: 'READ_THE_16-THREAD_MANIFESTO',
  },
  statusLabels: {
    systemState: 'System_State',
    sightingOrigin: 'Sighting_Origin',
    activationDate: 'Activation_Date',
  },
  bootLabels: {
    authenticated: 'AUTHENTICATED',
    standby: 'STANDBY',
    unknown: 'UNKNOWN',
    unknownNode: 'ANONYMOUS_NODE',
    active: 'ACTIVE',
    pending: 'PENDING',
    complete: 'STATUS: THE NOISE HAS STOPPED.',
  },
  bootLineTemplates: {
    sighting: 'SIGHTING: {location} SYNCING...',
    protocol: 'PROTOCOL: {authLabel} NODE ONLINE...',
    resonance: 'RESONANCE: {nodeLabel} LOCKED...',
    equity: 'EQUITY: {equityLabel} SIGNAL DETECTED...',
    complete: 'STATUS: THE NOISE HAS STOPPED.',
  },
  actions: [
    { label: 'ENTER_PEER_MODE', route: '/peer', icon: 'bi-people' },
    { label: 'VIEW_ENTITY_MENU', route: '/entity-menu', icon: 'bi-list-ul' },
    { label: 'PLACE_NEW_ORDER', route: '/place-order', icon: 'bi-cart-plus' },
    { label: 'TRACK_ACTIVE_ORDER', route: '/track-order', icon: 'bi-geo-alt' },
    { label: 'PAY_IO$', route: '/pay-io', icon: 'bi-wallet2' },
  ],
};

export const homeActionConfig = homeContentConfig.actions;
