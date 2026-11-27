export type SovereignNodeActionStatus = 'ready' | 'complete';

export type SovereignNodeAction = {
  id: string;
  order: number;
  title: string;
  category: string;
  summary: string;
  rationale: string;
  status: SovereignNodeActionStatus;
};

export const SOVEREIGN_NODE_PLEDGE = '1 World 1 People 1 Goal 1 Reality';

export const SOVEREIGN_NODE_RUNTIME = {
  threads: 16,
  relativityLaw: 'I = VR²',
  pairChannels: 2,
  spacetime: 'X, Y, Z, T',
  operatingSystem: 'IOPIC OS',
  connectivityLayer: 'Firebase Realtime Ledger',
  funding: {
    maintenanceUsd: 6000,
    restorationUsd: 4000,
  },
};

export const sovereignNodeActions: Array<Omit<SovereignNodeAction, 'status'>> = [
  {
    id: 'initialize-16-thread-mesh',
    order: 1,
    title: 'Initialize the 16-Thread Execution Mesh',
    category: 'Execution mesh',
    summary: 'Synchronize every local worker against the core 16-thread governance fabric.',
    rationale: 'A sovereign node should not act alone; it must distribute labor across the mesh before taking on any meaningful state change.',
  },
  {
    id: 'validate-law-of-virtual-relativity',
    order: 2,
    title: 'Validate the Law of Virtual Relativity',
    category: 'Equation',
    summary: 'Calibrate local node metrics so information integrity remains aligned with V and R².',
    rationale: 'The node must prove that I = VR² remains consistent before it claims a trustworthy or truthful informational state.',
  },
  {
    id: 'establish-binary-connected-pairs',
    order: 3,
    title: 'Establish Binary Connected Pair Channels',
    category: 'Connectivity',
    summary: 'Open and verify secure dual-party channels with neighboring nodes.',
    rationale: 'The foundation of interaction is two parties, two rationales, and a shared channel that can be audited without ambiguity.',
  },
  {
    id: 'anchor-4d-spacetime-domain',
    order: 4,
    title: 'Anchor into the 4D Spacetime Domain',
    category: 'Time sync',
    summary: 'Capture X, Y, Z, and T state so events remain time-aligned across the world graph.',
    rationale: 'Chronology is the trust layer when devices, agents, and transactions must reconcile across a global mesh.',
  },
  {
    id: 'mount-iopic-operating-system',
    order: 5,
    title: 'Mount the IOPIC Operating System',
    category: 'Operating system',
    summary: 'Activate the IO abstraction layer to coordinate internet and device operations.',
    rationale: 'Without a resilient IO layer, the node cannot govern data exchange, local devices, or remote coordination coherently.',
  },
  {
    id: 'engage-secure-passkey-handshake',
    order: 6,
    title: 'Engage Secure Passkey & Credential Handshakes',
    category: 'Security',
    summary: 'Verify hardware-backed credentials and encryption before onboarding trusted communications.',
    rationale: 'Enterprise-grade trust must live at the edge, not only in the ledger or the central API.',
  },
  {
    id: 'synchronize-firebase-ledger',
    order: 7,
    title: 'Synchronize with the Firebase Realtime Ledger',
    category: 'State sync',
    summary: 'Connect live data replication and transaction updates to the realtime ledger.',
    rationale: 'State changes should move in real time across the network to avoid stale or divergent world states.',
  },
  {
    id: 'activate-leaflet-mapping',
    order: 8,
    title: 'Activate Leaflet Geospatial Mapping Modules',
    category: 'Geospatial',
    summary: 'Load VRE coordinates and regional node overlays to visualize the operational landscape.',
    rationale: 'A node is more resilient when it can orient itself within a real and mapped spatial domain.',
  },
  {
    id: 'contribute-funding-to-biosphere-restoration',
    order: 9,
    title: 'Contribute to Biosphere Restoration Funding',
    category: 'Sustainability',
    summary: 'Allocate maintenance and ecological restoration capital through the funding model.',
    rationale: 'The sovereign node must maintain technical uptime while aligning operational resources with biosphere restoration at iopic.world/funding.',
  },
  {
    id: 'broadcast-sovereign-pledge',
    order: 10,
    title: 'Broadcast the Sovereign Pledge',
    category: 'Alignment',
    summary: 'Announce the node’s operational status with the foundational ISSAC pledge.',
    rationale: 'Visibility matters: a sovereign node must declare its purpose publicly so the ISSAC network can recognize and trust it.',
  },
];

export const createSovereignNodeActionState = (completedIds: string[] = []): SovereignNodeAction[] => {
  return sovereignNodeActions.map((action) => ({
    ...action,
    status: completedIds.includes(action.id) ? 'complete' : 'ready',
  }));
};

export type SovereignNodeSyncStatus = 'pending' | 'warming' | 'stable';

export const buildSovereignNodeSyncStatus = (completedIds: string[] = []): SovereignNodeSyncStatus => {
  const completed = new Set(completedIds).size;

  if (completed >= 7) {
    return 'stable';
  }

  if (completed >= 3) {
    return 'warming';
  }

  return 'pending';
};

export const buildSovereignNodeProgress = (completedIds: string[] = []) => {
  const actions = createSovereignNodeActionState(completedIds);
  const completed = actions.filter((action) => action.status === 'complete').length;

  return {
    completed,
    total: actions.length,
    percent: Math.round((completed / actions.length) * 100),
  };
};
