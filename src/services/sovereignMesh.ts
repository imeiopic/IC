export type SovereignNodeStatus = 'SUID_DORMANT' | 'SUID_VALIDATED' | 'SUID_REVOKED';

export interface SovereignNodeState {
  id: string;
  active: boolean;
  status: SovereignNodeStatus;
}

export const createSovereignNodeState = (id: string): SovereignNodeState => ({
  id,
  active: false,
  status: 'SUID_DORMANT'
});

export const toggleSUIDNodeState = (node: SovereignNodeState): SovereignNodeState => {
  const active = !node.active;

  return {
    ...node,
    active,
    status: active ? 'SUID_VALIDATED' : 'SUID_REVOKED'
  };
};
