import { ValueMesh } from '@/services/ValueMesh';

export type GroupFundingMode = 'grounding' | 'invitee';
export type GroupPrivacy = 'private' | 'invite-only' | 'public';

export interface MyGroup {
  id: string;
  name: string;
  description: string;
  category: string;
  privacy: GroupPrivacy;
  fundingMode: GroupFundingMode;
  status: 'draft' | 'active' | 'funding';
  members: number;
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
    logoData: null,
    createdAt: new Date().toISOString(),
  },
];

export const getGroundingFee = (memberCount: number) =>
  ValueMesh.quoteGrounding(Math.max(1, Number.isFinite(memberCount) ? memberCount : 1), 0);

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
  logoData: input.logoData || null,
  createdAt: input.createdAt || new Date().toISOString(),
});
