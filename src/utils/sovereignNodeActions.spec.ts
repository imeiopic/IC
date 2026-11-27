import { describe, expect, it } from 'vitest';
import {
  buildSovereignNodeProgress,
  buildSovereignNodeSyncStatus,
  createSovereignNodeActionState,
  sovereignNodeActions,
  SOVEREIGN_NODE_PLEDGE,
} from './sovereignNodeActions';

describe('sovereign node action plan', () => {
  it('exposes the full 10-step activation sequence', () => {
    expect(sovereignNodeActions).toHaveLength(10);
    expect(sovereignNodeActions[0].id).toBe('initialize-16-thread-mesh');
    expect(sovereignNodeActions[9].id).toBe('broadcast-sovereign-pledge');
  });

  it('marks completed actions and calculates progress accurately', () => {
    const state = createSovereignNodeActionState(['initialize-16-thread-mesh', 'validate-law-of-virtual-relativity']);
    expect(state[0].status).toBe('complete');
    expect(state[1].status).toBe('complete');
    expect(state[2].status).toBe('ready');
    expect(buildSovereignNodeProgress(['initialize-16-thread-mesh', 'validate-law-of-virtual-relativity'])).toEqual({
      completed: 2,
      total: 10,
      percent: 20,
    });
  });

  it('tracks firebase sync readiness using the same completion thresholds as the ledger', () => {
    expect(buildSovereignNodeSyncStatus([])).toBe('pending');
    expect(buildSovereignNodeSyncStatus(['initialize-16-thread-mesh', 'validate-law-of-virtual-relativity'])).toBe('pending');
    expect(buildSovereignNodeSyncStatus(Array.from({ length: 3 }, (_, index) => sovereignNodeActions[index].id))).toBe('warming');
    expect(buildSovereignNodeSyncStatus(Array.from({ length: 7 }, (_, index) => sovereignNodeActions[index].id))).toBe('stable');
  });

  it('includes the sovereign proclamation used by the node runtime', () => {
    expect(SOVEREIGN_NODE_PLEDGE).toBe('1 World 1 People 1 Goal 1 Reality');
  });
});
