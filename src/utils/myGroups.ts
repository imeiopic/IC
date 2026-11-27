import { ValueMesh } from '@/services/ValueMesh';

export type GroupFundingMode = 'grounding' | 'invitee';
export type GroupPrivacy = 'private' | 'invite-only' | 'public';
export type GroupEntryModel = 'one-time' | 'monthly' | 'tiered';
export type GroupPlatformModel = 'flat-rate' | 'per-member' | 'transaction';

export interface GroupEconomicsSnapshot {
  entryFee: number;
  paymentProcessingFee: number;
  platformFee: number;
  netRevenuePerMember: number;
  totalNetRevenue: number;
  platformModel: GroupPlatformModel;
  entryModel: GroupEntryModel;
}

export interface MyGroup {
  id: string;
  name: string;
  description: string;
  category: string;
  privacy: GroupPrivacy;
  fundingMode: GroupFundingMode;
  status: 'draft' | 'active' | 'funding';
  members: number;
  entryFee: number;
  entryModel: GroupEntryModel;
  platformModel: GroupPlatformModel;
  platformFeeMonthly: number;
  platformFeePerMember: number;
  platformTakePercent: number;
  logoData: string | null;
  createdAt: string;
}

export const MY_GROUPS_STORAGE_KEY = 'iopic-my-groups';

const createDefaultGroups = (): MyGroup[] => [
  {
    id: 'default-io-labs',
    name: 'IO Labs',
    description: 'Core civic operators and maintainers.',
    category: 'community',
    privacy: 'invite-only',
    fundingMode: 'grounding',
    status: 'active',
    members: 12,
    entryFee: 120,
    entryModel: 'monthly',
    platformModel: 'flat-rate',
    platformFeeMonthly: 20,
    platformFeePerMember: 2,
    platformTakePercent: 3,
    logoData: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'default-guardian-circle',
    name: 'Guardian Circle',
    description: 'Trusted local advocates and field stewards.',
    category: 'security',
    privacy: 'private',
    fundingMode: 'invitee',
    status: 'funding',
    members: 7,
    entryFee: 250,
    entryModel: 'one-time',
    platformModel: 'transaction',
    platformFeeMonthly: 0,
    platformFeePerMember: 0,
    platformTakePercent: 4,
    logoData: null,
    createdAt: new Date().toISOString(),
  },
];

export const getGroundingFee = (memberCount: number) =>
  ValueMesh.quoteGrounding(Math.max(1, Number.isFinite(memberCount) ? memberCount : 1), 0);

export const calculateGroupEconomics = (config: {
  entryFee?: number;
  members?: number;
  entryModel?: GroupEntryModel;
  platformModel?: GroupPlatformModel;
  platformFeeMonthly?: number;
  platformFeePerMember?: number;
  platformTakePercent?: number;
}): GroupEconomicsSnapshot => {
  const entryFee = Math.max(0, Number(config.entryFee) || 0);
  const members = Math.max(1, Number(config.members) || 1);
  const entryModel = config.entryModel || 'one-time';
  const platformModel = config.platformModel || 'transaction';
  const platformFeeMonthly = Math.max(0, Number(config.platformFeeMonthly) || 0);
  const platformFeePerMember = Math.max(0, Number(config.platformFeePerMember) || 0);
  const platformTakePercent = Math.max(0, Number(config.platformTakePercent) || 0);

  const paymentProcessingFee = entryFee * 0.029 + 0.3;

  let platformFee = 0;
  if (platformModel === 'flat-rate') {
    platformFee = platformFeeMonthly;
  } else if (platformModel === 'per-member') {
    platformFee = platformFeePerMember * members;
  } else {
    platformFee = entryFee * (platformTakePercent / 100);
  }

  const platformCostPerMember = platformFee / members;
  const netRevenuePerMember = Math.max(0, entryFee - paymentProcessingFee - platformCostPerMember);
  const totalNetRevenue = Math.max(0, entryFee * members - paymentProcessingFee * members - platformFee);

  return {
    entryFee,
    paymentProcessingFee,
    platformFee,
    netRevenuePerMember,
    totalNetRevenue,
    platformModel,
    entryModel,
  };
};

export const readMyGroups = (): MyGroup[] => {
  if (typeof window === 'undefined') {
    return createDefaultGroups();
  }

  try {
    const raw = window.localStorage.getItem(MY_GROUPS_STORAGE_KEY);
    if (!raw) {
      return createDefaultGroups();
    }

    const parsed = JSON.parse(raw) as MyGroup[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createDefaultGroups();
  } catch (error) {
    console.warn('Unable to read my groups from localStorage', error);
    return createDefaultGroups();
  }
};

export const writeMyGroups = (groups: MyGroup[]) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(MY_GROUPS_STORAGE_KEY, JSON.stringify(groups));
  }

  return groups;
};

export const createGroupRecord = (input: Partial<MyGroup> & Pick<MyGroup, 'name'>): MyGroup => ({
  id: input.id || (globalThis.crypto && 'randomUUID' in globalThis.crypto ? globalThis.crypto.randomUUID() : `group-${Date.now()}`),
  name: input.name,
  description: input.description || '',
  category: input.category || 'community',
  privacy: input.privacy || 'invite-only',
  fundingMode: input.fundingMode || 'grounding',
  status: input.status || 'draft',
  members: input.members || 1,
  entryFee: input.entryFee || 0,
  entryModel: input.entryModel || 'one-time',
  platformModel: input.platformModel || 'transaction',
  platformFeeMonthly: input.platformFeeMonthly || 0,
  platformFeePerMember: input.platformFeePerMember || 0,
  platformTakePercent: input.platformTakePercent || 3,
  logoData: input.logoData || null,
  createdAt: input.createdAt || new Date().toISOString(),
});

const createCheckoutAttemptId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `group-entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export const initiateGroupEntryCheckout = async (group: Pick<MyGroup, 'id' | 'name' | 'fundingMode' | 'members' | 'entryFee' | 'entryModel' | 'platformModel' | 'platformFeeMonthly' | 'platformFeePerMember' | 'platformTakePercent'>) => {
  const entryFee = Math.max(0, Number(group.entryFee) || 0);
  if (!entryFee) {
    throw new Error('This group does not yet have an entry fee configured.');
  }

  const response = await fetch('/api/checkout/create-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: entryFee,
      currency: 'usd',
      paymentMethod: 'card',
      userId: 'anonymous',
      paymentAttemptId: createCheckoutAttemptId(),
      fundingMode: group.fundingMode,
      memberCount: Math.max(1, Number(group.members) || 1),
      groupId: group.id,
      groupName: group.name,
      entryModel: group.entryModel,
      platformModel: group.platformModel,
      platformFeeMonthly: group.platformFeeMonthly,
      platformFeePerMember: group.platformFeePerMember,
      platformTakePercent: group.platformTakePercent,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.error || payload?.message || 'Group checkout failed.');
  }

  const redirectTarget = (payload?.url || payload?.paymentLinkUrl || payload?.directPaymentLink || '').trim();
  if (redirectTarget) {
    if (typeof window !== 'undefined') {
      window.location.assign(redirectTarget);
    }
    return payload;
  }

  if (payload?.sessionId) {
    if (typeof window !== 'undefined') {
      window.location.assign(`/?status=success&session_id=${encodeURIComponent(payload.sessionId)}`);
    }
    return payload;
  }

  throw new Error('The gateway did not return a valid checkout URL.');
};
