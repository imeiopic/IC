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

  it('builds and parses QR pay requests for grounded-node funded no-bank grounding', () => {
    const qrUrl = ValueMesh.buildNoBankGroundingRequestUrl({
      targetSUID: 'unbanked-node',
      amountUsd: 10,
      payerNodeSUID: 'grounded-sponsor',
      payerBankId: 'chase',
      payerBankName: 'Chase',
      mode: 'no-bank'
    }, 'https://iopic.world');

    expect(qrUrl).toContain('mode=no-bank');
    expect(qrUrl).toContain('targetSUID=unbanked-node');
    expect(qrUrl).toContain('payerBankId=chase');

    expect(ValueMesh.parseNoBankGroundingRequest(qrUrl)).toEqual({
      targetSUID: 'unbanked-node',
      amountUsd: 10,
      payerNodeSUID: 'grounded-sponsor',
      payerBankId: 'chase',
      payerBankName: 'Chase',
      mode: 'no-bank'
    });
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
      anchor: { ...baseRequest.anchor, connectionCount: -1 }
    })).toThrow('non-negative integer');
    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      sponsors: [{ ...baseRequest.sponsors[0], hasBankAccount: false }]
    })).toThrow(RangeError);
    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      anchor: { ...baseRequest.anchor, nodeSUID: baseRequest.targetSUID }
    })).toThrow(RangeError);
    expect(() => ValueMesh.quoteNoBankGrounding({
      ...baseRequest,
      targetSUID: ''
    })).toThrow('node SUID');
  });

  it('builds a no-bank grounding request URL even when no browser origin is available', () => {
    const request = {
      targetSUID: 'unbanked-node',
      amountUsd: 10,
      payerNodeSUID: 'grounded-sponsor',
      mode: 'no-bank' as const,
    };

    const qrUrl = ValueMesh.buildNoBankGroundingRequestUrl(request, undefined);
    const parsed = new URL(qrUrl);

    expect(parsed.pathname).toBe('/grounding');
    expect(parsed.searchParams.get('mode')).toBe('no-bank');
    expect(parsed.searchParams.get('targetSUID')).toBe('unbanked-node');
    expect(parsed.searchParams.get('payerNodeSUID')).toBe('grounded-sponsor');
    expect(parsed.searchParams.get('amountUsd')).toBe('10');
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
      currency: 'USD',
      settlementMethod: 'MULTI_FIAT_BANK_TRANSFER',
      payerHasFiatBank: true,
      entityHasFiatBank: true,
      bankIds: ['bank-1', 'bank-2']
    })).not.toThrow();

    expect(() => ValueMesh.validateEntityPayment({
      acceptance: 'FIAT_BANK_TRANSFER_ONLY',
      currency: 'USD',
      settlementMethod: 'MULTI_FIAT_BANK_TRANSFER',
      payerHasFiatBank: true,
      entityHasFiatBank: true,
      bankIds: []
    })).toThrow('at least one linked bank account');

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

  it('accepts customer grounding funded by qualifying minimum orders or vouchers', () => {
    expect(ValueMesh.quoteCustomerGroundingFunding({
      customerOrderTotalUsd: 75,
      minimumOrderUsd: 50
    })).toEqual({ usd: 10, io: 0 });

    expect(ValueMesh.quoteCustomerGroundingFunding({
      conditionalVoucherValueUsd: 15
    })).toEqual({ usd: 10, io: 0 });

    expect(ValueMesh.quoteCustomerGroundingFunding({
      unconditionalVoucherValueUsd: 15
    })).toEqual({ usd: 10, io: 0 });

    expect(() => ValueMesh.quoteCustomerGroundingFunding({
      customerOrderTotalUsd: 25,
      minimumOrderUsd: 50
    })).toThrow('qualifying minimum order or valid voucher');

    expect(() => ValueMesh.validateEntityPayment({
      acceptance: 'CUSTOMER_GROUNDING_FUNDED',
      currency: 'USD',
      settlementMethod: 'CUSTOMER_MINIMUM_ORDER',
      payerHasFiatBank: true,
      entityHasFiatBank: true,
      minimumOrderUsd: 50,
      customerOrderTotalUsd: 40
    })).toThrow('meet the minimum order threshold');

    expect(() => ValueMesh.validateEntityPayment({
      acceptance: 'CUSTOMER_GROUNDING_FUNDED',
      currency: 'USD',
      settlementMethod: 'CONDITIONAL_VOUCHER',
      payerHasFiatBank: true,
      entityHasFiatBank: true,
      conditionalVoucherValueUsd: 0
    })).toThrow('positive value');
  });

  it('quotes first-year and renewal membership in their respective currencies', () => {
    expect(ValueMesh.quoteEntityMembership(3, 1)).toEqual({ usd: 15, io: 0 });
    expect(ValueMesh.quoteEntityMembership(3, 2)).toEqual({ usd: 0, io: 3 });
  });
});