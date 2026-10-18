import { describe, expect, it } from 'vitest';
import { ValueMesh } from './ValueMesh';

describe('ValueMesh fee quotes', () => {
  it('quotes QR scan connections in USD now and IO for the native schedule', () => {
    expect(ValueMesh.quoteQrScanConnection()).toEqual({ usd: 0.016, io: 0 });
    expect(ValueMesh.quoteQrScanConnection('io')).toEqual({ usd: 0, io: 0.016 });
  });

  it('quotes $10 for a solo ungrounded node', () => {
    expect(ValueMesh.quoteGrounding()).toEqual({ usd: 10, io: 0 });
  });

  it('quotes sponsored grounding when one or two bank-linked nodes fund it', () => {
    const anchor = { nodeSUID: 'anchor-1', groundingTierUsd: 10, connectionCount: 0 };

    expect(ValueMesh.quoteNoBankGrounding({
      targetSUID: 'unbanked-1',
      targetHasBankAccount: false,
      sponsors: [{ nodeSUID: 'sponsor-1', hasBankAccount: true, contributionUsd: 10 }],
      anchor
    })).toEqual({ usd: 10, io: 0 });

    expect(ValueMesh.quoteNoBankGrounding({
      targetSUID: 'unbanked-1',
      targetHasBankAccount: false,
      sponsors: [
        { nodeSUID: 'sponsor-1', hasBankAccount: true, contributionUsd: 5 },
        { nodeSUID: 'sponsor-2', hasBankAccount: true, contributionUsd: 5 }
      ],
      anchor
    })).toEqual({ usd: 10, io: 0 });
  });

  it('rejects invalid sponsors and anchors for no-bank grounding', () => {
    const baseRequest = {
      targetSUID: 'unbanked-1',
      targetHasBankAccount: false,
      sponsors: [{ nodeSUID: 'sponsor-1', hasBankAccount: true, contributionUsd: 10 }],
      anchor: { nodeSUID: 'anchor-1', groundingTierUsd: 10, connectionCount: 0 }
    };

    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      targetHasBankAccount: true
    })).toThrow(RangeError);
    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      sponsors: [{ ...baseRequest.sponsors[0], contributionUsd: 5 }]
    })).toThrow(RangeError);
    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      anchor: { ...baseRequest.anchor, connectionCount: 1 }
    })).toThrow(RangeError);
    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      sponsors: [{ ...baseRequest.sponsors[0], hasBankAccount: false }]
    })).toThrow(RangeError);
    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      anchor: { ...baseRequest.anchor, nodeSUID: baseRequest.targetSUID }
    })).toThrow(RangeError);
  });

  it('quotes $25 for the minimum four-connection business entity', () => {
    expect(ValueMesh.quoteBusinessEntity(4)).toEqual({ usd: 25, io: 0 });
    expect(() => ValueMesh.quoteBusinessEntity(3)).toThrow(RangeError);
  });

  it('allows USD payments only by bank transfer when both parties have fiat banks linked', () => {
    expect(() => ValueMesh.validateEntityPayment({
      acceptance: 'FIAT_BANK_TRANSFER_ONLY',
      currency: 'USD',
      settlementMethod: 'FIAT_BANK_TRANSFER',
      payerHasFiatBank: true,
      entityHasFiatBank: true
    })).not.toThrow();

    expect(() => ValueMesh.validateEntityPayment({
      acceptance: 'FIAT_BANK_TRANSFER_ONLY',
      currency: 'IO$',
      settlementMethod: 'IO_BANK_TRANSFER',
      payerHasFiatBank: true,
      entityHasFiatBank: true
    })).toThrow('accepts fiat USD only');
    expect(() => ValueMesh.validateEntityPayment({
      acceptance: 'FIAT_BANK_TRANSFER_ONLY',
      currency: 'USD',
      settlementMethod: 'IO_BANK_TRANSFER',
      payerHasFiatBank: true,
      entityHasFiatBank: true
    })).toThrow('bank-to-bank transfer');
    expect(() => ValueMesh.validateEntityPayment({
      acceptance: 'FIAT_BANK_TRANSFER_ONLY',
      currency: 'USD',
      settlementMethod: 'FIAT_BANK_TRANSFER',
      payerHasFiatBank: true,
      entityHasFiatBank: false
    })).toThrow('Both parties');
  });

  it('charges grounded nodes in IO rather than USD', () => {
    expect(ValueMesh.quoteGrounding(0, 2)).toEqual({ usd: 5, io: 2 });
  });

  it('quotes first-year and renewal membership in their respective currencies', () => {
    expect(ValueMesh.quoteEntityMembership(3, 1)).toEqual({ usd: 15, io: 0 });
    expect(ValueMesh.quoteEntityMembership(3, 2)).toEqual({ usd: 0, io: 3 });
  });
});