import { describe, expect, it } from 'vitest';
import { getPeerAsset, getStatusClass, normalizeNodeId, isTransferAmountValid } from './peerLogic';

describe('peerLogic', () => {
  it('maps equity tiers to the correct asset paths', () => {
    expect(getPeerAsset(0)).toBe('/images/1$.jpg');
    expect(getPeerAsset(10)).toBe('/images/10$.jpg');
    expect(getPeerAsset(100)).toBe('/images/100$.jpg');
    expect(getPeerAsset(1000)).toBe('/images/1000$.jpg');
  });

  it('returns the expected status classes', () => {
    expect(getStatusClass('SYMMETRY_GRANTED')).toBe('text-emerald-500');
    expect(getStatusClass('PENDING')).toBe('text-info');
  });

  it('normalizes node ids for display and lookup', () => {
    expect(normalizeNodeId('  node-123  ')).toBe('node-123');
    expect(normalizeNodeId(undefined)).toBe('');
  });

  it('validates transfer amounts safely', () => {
    expect(isTransferAmountValid(1600)).toBe(true);
    expect(isTransferAmountValid(0)).toBe(false);
    expect(isTransferAmountValid(-10)).toBe(false);
  });
});
