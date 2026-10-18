import { describe, it, expect } from 'vitest';
import { IopicDeEscalation } from '../DeEscalation';

describe('IopicDeEscalation', () => {
  it('returns a de-escalation summary for a cluster', async () => {
    const result = await IopicDeEscalation.initializeWithdrawal('cluster-1');

    expect(result).toContain('SYMMETRY RESTORED');
  });
});
