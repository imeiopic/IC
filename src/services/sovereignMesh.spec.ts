import { describe, expect, it } from 'vitest';
import { toggleSUIDNodeState, createSovereignNodeState } from './sovereignMesh';

describe('sovereignMesh consent logic', () => {
  it('activates a dormant sovereign node and deactivates it on the next consent toggle', () => {
    const nodeState = createSovereignNodeState('suid_12_07');

    expect(nodeState.active).toBe(false);

    const activated = toggleSUIDNodeState(nodeState);
    expect(activated.active).toBe(true);
    expect(activated.status).toBe('SUID_VALIDATED');

    const deactivated = toggleSUIDNodeState(activated);
    expect(deactivated.active).toBe(false);
    expect(deactivated.status).toBe('SUID_REVOKED');
  });
});
