// src/services/ValueMesh.ts
import { eSIMEngine } from './eSIMEngine';

export interface NodeState {
  nodeSUID: string;
  isInitialized: boolean;
  isPaired: boolean;
  isExternalBridgeActive: boolean;
  availableEnergy: number;
  activeThreads: string[];
}

export interface FeeQuote {
  usd: number;
  io: number;
}

export type EntityPaymentAcceptance = 'IO_ONLY' | 'FIAT_BANK_TRANSFER_ONLY' | 'CUSTOMER_GROUNDING_FUNDED';
export type EntitySettlementMethod =
  | 'FIAT_BANK_TRANSFER'
  | 'IO_BANK_TRANSFER'
  | 'MULTI_FIAT_BANK_TRANSFER'
  | 'CUSTOMER_MINIMUM_ORDER'
  | 'CONDITIONAL_VOUCHER'
  | 'UNCONDITIONAL_VOUCHER';

export interface EntityPaymentAttempt {
  acceptance: EntityPaymentAcceptance;
  currency: 'USD' | 'IO$';
  settlementMethod: EntitySettlementMethod;
  payerHasFiatBank: boolean;
  entityHasFiatBank: boolean;
  bankIds?: string[];
  minimumOrderUsd?: number;
  minimumOrder?: number;
  minimumOrderTotalUsd?: number;
  customerOrderTotalUsd?: number;
  customerOrderTotal?: number;
  conditionalVoucherValueUsd?: number;
  conditionalVoucherValue?: number;
  conditionalVoucherAmountUsd?: number;
  unconditionalVoucherValueUsd?: number;
  unconditionalVoucherValue?: number;
  unconditionalVoucherAmountUsd?: number;
}

export interface EntityCustomerGroundingFundingOption {
  customerOrderTotalUsd?: number;
  customerOrderTotal?: number;
  minimumOrderUsd?: number;
  minimumOrder?: number;
  minimumOrderTotalUsd?: number;
  conditionalVoucherValueUsd?: number;
  conditionalVoucherValue?: number;
  conditionalVoucherAmountUsd?: number;
  unconditionalVoucherValueUsd?: number;
  unconditionalVoucherValue?: number;
  unconditionalVoucherAmountUsd?: number;
}

export type CustomerGroundingFundingOption = EntityCustomerGroundingFundingOption;
export type EntityGroundingFundingOption = EntityCustomerGroundingFundingOption;

export interface GroundingSponsor {
  nodeSUID: string;
  hasBankAccount: boolean;
  contributionUsd: number;
}

export interface NoBankGroundingRequest {
  targetSUID: string;
  targetHasBankAccount: boolean;
  sponsors: GroundingSponsor[];
  anchor: {
    nodeSUID: string;
    groundingTierUsd: number;
    connectionCount: number;
  };
}

export interface NoBankGroundingPaymentRequest {
  targetSUID: string;
  amountUsd: number;
  payerNodeSUID: string;
  payerBankId?: string;
  payerBankName?: string;
  mode: 'no-bank';
}

class ValueMeshEngine {
  // Hardcoded structural vectors (5 / 10 / 20)
  private readonly INIT_SELF_STAKE = 5;
  private readonly PEER_LINK_STAKE = 10;
  private readonly EXTERNAL_BRIDGE_STAKE = 20;
  private readonly MAX_THREADS = 16;
  private readonly GROUNDING_FEE_USD = 5;
  private readonly UNGROUNDED_NODE_FEE_USD = 5;
  private readonly GROUNDED_NODE_FEE_IO = 1;
  private readonly MIN_ENTITY_CONNECTIONS = 4;
  private readonly FIRST_YEAR_MEMBER_FEE_USD = 5;
  private readonly RENEWAL_MEMBER_FEE_IO = 1;
  private readonly QR_SCAN_CONNECTION_FEE = 0.016;

  public quoteQrScanConnection(currency: 'usd' | 'io' = 'usd'): FeeQuote {
    return currency === 'usd'
      ? { usd: this.QR_SCAN_CONNECTION_FEE, io: 0 }
      : { usd: 0, io: this.QR_SCAN_CONNECTION_FEE };
  }

  public quoteGrounding(ungroundedNodeCount = 1, groundedNodeCount = 0): FeeQuote {
    this.assertNonNegativeInteger(ungroundedNodeCount, 'ungroundedNodeCount');
    this.assertNonNegativeInteger(groundedNodeCount, 'groundedNodeCount');

    return {
      usd: this.GROUNDING_FEE_USD + ungroundedNodeCount * this.UNGROUNDED_NODE_FEE_USD,
      io: groundedNodeCount * this.GROUNDED_NODE_FEE_IO
    };
  }

  public quoteNoBankGrounding(request: NoBankGroundingRequest): FeeQuote {
    const targetSUID = String(request.targetSUID ?? '').trim();
    if (!targetSUID) {
      throw new RangeError('The unbanked target must have a node SUID');
    }
    if (request.targetHasBankAccount) {
      throw new RangeError('Sponsored grounding is only for nodes without a bank account');
    }

    if (request.sponsors.length !== 1 && request.sponsors.length !== 2) {
      throw new RangeError('Sponsored grounding requires one or two sponsors');
    }

    const sponsorIds = request.sponsors.map((sponsor) => String(sponsor.nodeSUID ?? '').trim());
    if (
      sponsorIds.some((nodeSUID) => !nodeSUID || nodeSUID === targetSUID) ||
      new Set(sponsorIds).size !== sponsorIds.length
    ) {
      throw new RangeError('Sponsors must be distinct identified nodes');
    }
    if (request.sponsors.some((sponsor) => !sponsor.hasBankAccount)) {
      throw new RangeError('Grounding sponsors must be bank-linked nodes');
    }

    const contributions = request.sponsors.map((sponsor) => sponsor.contributionUsd).sort();
    const allowedSplit =
      (contributions.length === 1 && contributions[0] === 10) ||
      (contributions.length === 2 && contributions[0] === 5 && contributions[1] === 5);
    if (!allowedSplit) {
      throw new RangeError('Grounding must be funded by one $10 sponsor or two $5 sponsors');
    }

    const anchorNodeSUID = String(request.anchor.nodeSUID ?? '').trim();
    if (
      !anchorNodeSUID ||
      anchorNodeSUID === targetSUID ||
      !Number.isInteger(request.anchor.groundingTierUsd) ||
      request.anchor.groundingTierUsd !== 10
    ) {
      throw new RangeError('The routing anchor must be a node grounded at the $10 tier');
    }
    if (!Number.isInteger(request.anchor.connectionCount) || request.anchor.connectionCount < 0) {
      throw new RangeError('The routing anchor connection count must be a non-negative integer');
    }
    if (request.anchor.connectionCount !== 0) {
      throw new RangeError('The routing anchor must have zero connections');
    }

    return { usd: 10, io: 0 };
  }

  public buildNoBankGroundingRequestUrl(request: NoBankGroundingPaymentRequest, baseUrl?: string): string {
    const resolvedBaseUrl = this.resolveBaseUrl(baseUrl);
    const targetSUID = String(request.targetSUID ?? '').trim();
    const payerNodeSUID = String(request.payerNodeSUID ?? '').trim();
    if (!targetSUID) {
      throw new RangeError('The target node SUID is required to build a grounding QR request');
    }
    if (!payerNodeSUID) {
      throw new RangeError('The paying grounded node must have a node SUID');
    }
    if (!Number.isFinite(request.amountUsd) || request.amountUsd <= 0) {
      throw new RangeError('The grounding amount must be a positive number');
    }

    const url = new URL('/grounding', resolvedBaseUrl);
    url.searchParams.set('mode', 'no-bank');
    url.searchParams.set('targetSUID', targetSUID);
    url.searchParams.set('payerNodeSUID', payerNodeSUID);
    url.searchParams.set('amountUsd', String(request.amountUsd));
    if (request.payerBankId) {
      url.searchParams.set('payerBankId', request.payerBankId);
    }
    if (request.payerBankName) {
      url.searchParams.set('payerBankName', request.payerBankName);
    }
    return url.toString();
  }

  public parseNoBankGroundingRequest(value: string): NoBankGroundingPaymentRequest | null {
    try {
      const url = new URL(value);
      const mode = url.searchParams.get('mode');
      const targetSUID = url.searchParams.get('targetSUID');
      const payerNodeSUID = url.searchParams.get('payerNodeSUID');
      const amountUsd = Number(url.searchParams.get('amountUsd') ?? '10');

      if (mode !== 'no-bank' || !targetSUID || !payerNodeSUID) {
        return null;
      }

      return {
        mode: 'no-bank',
        targetSUID,
        payerNodeSUID,
        amountUsd: Number.isFinite(amountUsd) ? amountUsd : 10,
        payerBankId: url.searchParams.get('payerBankId') ?? undefined,
        payerBankName: url.searchParams.get('payerBankName') ?? undefined,
      };
    } catch {
      return null;
    }
  }

  public quoteBusinessEntity(ungroundedConnectionCount: number): FeeQuote {
    this.assertNonNegativeInteger(ungroundedConnectionCount, 'ungroundedConnectionCount');
    if (ungroundedConnectionCount < this.MIN_ENTITY_CONNECTIONS) {
      throw new RangeError(`Business entities require at least ${this.MIN_ENTITY_CONNECTIONS} ungrounded connections`);
    }

    return {
      usd: this.GROUNDING_FEE_USD + ungroundedConnectionCount * this.UNGROUNDED_NODE_FEE_USD,
      io: 0
    };
  }

  public validateNoBankGroundingPayment(request: NoBankGroundingPaymentRequest): void {
    if (request.mode !== 'no-bank') {
      throw new RangeError('This pay request must represent a no-bank grounding flow');
    }
    if (!String(request.targetSUID ?? '').trim()) {
      throw new RangeError('The target node SUID is required');
    }
    if (!String(request.payerNodeSUID ?? '').trim()) {
      throw new RangeError('The paying grounded node must be identified');
    }
    if (request.amountUsd <= 0) {
      throw new RangeError('The grounding contribution must be greater than zero');
    }
    if (request.payerBankId && !request.payerBankId.trim()) {
      throw new RangeError('The payer bank identifier cannot be blank');
    }
  }

  public quoteCustomerGroundingFunding(options: EntityCustomerGroundingFundingOption = {}): FeeQuote {
    const minimumOrderUsd = Number(options.minimumOrderUsd ?? options.minimumOrder ?? options.minimumOrderTotalUsd ?? 0);
    const customerOrderTotalUsd = Number(options.customerOrderTotalUsd ?? options.customerOrderTotal ?? 0);
    const conditionalVoucherValueUsd = Number(
      options.conditionalVoucherValueUsd ?? options.conditionalVoucherValue ?? options.conditionalVoucherAmountUsd ?? 0
    );
    const unconditionalVoucherValueUsd = Number(
      options.unconditionalVoucherValueUsd ?? options.unconditionalVoucherValue ?? options.unconditionalVoucherAmountUsd ?? 0
    );

    const qualifiesByMinimumOrder =
      Number.isFinite(minimumOrderUsd) && minimumOrderUsd > 0 && Number.isFinite(customerOrderTotalUsd) && customerOrderTotalUsd >= minimumOrderUsd;
    const qualifiesByConditionalVoucher =
      Number.isFinite(conditionalVoucherValueUsd) && conditionalVoucherValueUsd > 0;
    const qualifiesByUnconditionalVoucher =
      Number.isFinite(unconditionalVoucherValueUsd) && unconditionalVoucherValueUsd > 0;

    if (!qualifiesByMinimumOrder && !qualifiesByConditionalVoucher && !qualifiesByUnconditionalVoucher) {
      throw new RangeError('Customer grounding must be funded by a qualifying minimum order or valid voucher');
    }

    return { usd: this.GROUNDING_FEE_USD + this.UNGROUNDED_NODE_FEE_USD, io: 0 };
  }

  public quoteEntityGroundingFunding(options: EntityCustomerGroundingFundingOption = {}): FeeQuote {
    return this.quoteCustomerGroundingFunding(options);
  }

  public quoteCustomerGrounding(options: EntityCustomerGroundingFundingOption = {}): FeeQuote {
    return this.quoteCustomerGroundingFunding(options);
  }

  public validateCustomerGroundingFunding(attempt: EntityPaymentAttempt): void {
    this.validateEntityPayment(attempt);
  }

  public validateEntityPayment(attempt: EntityPaymentAttempt): void {
    if (attempt.acceptance === 'FIAT_BANK_TRANSFER_ONLY') {
      if (attempt.currency !== 'USD') {
        throw new RangeError('This entity accepts fiat USD only');
      }

      const isFiatBankTransfer =
        attempt.settlementMethod === 'FIAT_BANK_TRANSFER' ||
        attempt.settlementMethod === 'MULTI_FIAT_BANK_TRANSFER';

      if (!isFiatBankTransfer) {
        throw new RangeError('Fiat payments must use a bank-to-bank transfer');
      }

      if (attempt.settlementMethod === 'MULTI_FIAT_BANK_TRANSFER') {
        const bankIds = Array.isArray(attempt.bankIds) ? attempt.bankIds.filter(Boolean) : [];
        if (bankIds.length === 0) {
          throw new RangeError('Multi-bank payments require at least one linked bank account');
        }
      }

      if (!attempt.payerHasFiatBank || !attempt.entityHasFiatBank) {
        throw new RangeError('Both parties must have a linked fiat bank account');
      }
      return;
    }

    if (attempt.acceptance === 'CUSTOMER_GROUNDING_FUNDED') {
      const minimumOrderUsd = Number(
        attempt.minimumOrderUsd ?? attempt.minimumOrder ?? attempt.minimumOrderTotalUsd ?? 0
      );
      const customerOrderTotalUsd = Number(attempt.customerOrderTotalUsd ?? attempt.customerOrderTotal ?? 0);
      const conditionalVoucherValueUsd = Number(
        attempt.conditionalVoucherValueUsd ?? attempt.conditionalVoucherValue ?? attempt.conditionalVoucherAmountUsd ?? 0
      );
      const unconditionalVoucherValueUsd = Number(
        attempt.unconditionalVoucherValueUsd ?? attempt.unconditionalVoucherValue ?? attempt.unconditionalVoucherAmountUsd ?? 0
      );

      const hasMinimumOrder = Number.isFinite(minimumOrderUsd) && minimumOrderUsd > 0;
      const meetsMinimumOrder = hasMinimumOrder && Number.isFinite(customerOrderTotalUsd) && customerOrderTotalUsd >= minimumOrderUsd;
      const hasConditionalVoucher = Number.isFinite(conditionalVoucherValueUsd) && conditionalVoucherValueUsd > 0;
      const hasUnconditionalVoucher = Number.isFinite(unconditionalVoucherValueUsd) && unconditionalVoucherValueUsd > 0;

      if (attempt.settlementMethod === 'CUSTOMER_MINIMUM_ORDER') {
        if (!hasMinimumOrder) {
          throw new RangeError('A minimum-order customer grounding option requires a minimum order threshold');
        }
        if (!meetsMinimumOrder) {
          throw new RangeError('The customer order total must meet the minimum order threshold');
        }
        return;
      }

      if (attempt.settlementMethod === 'CONDITIONAL_VOUCHER') {
        if (!hasConditionalVoucher) {
          throw new RangeError('Conditional vouchers must carry a positive value');
        }
        return;
      }

      if (attempt.settlementMethod === 'UNCONDITIONAL_VOUCHER') {
        if (!hasUnconditionalVoucher) {
          throw new RangeError('Unconditional vouchers must carry a positive value');
        }
        return;
      }

      throw new RangeError('Customer-grounded funding accepts minimum-order or voucher-based settlement only');
    }

    if (attempt.currency !== 'IO$' || attempt.settlementMethod !== 'IO_BANK_TRANSFER') {
      throw new RangeError('This entity accepts IO$ transfers only');
    }
  }

  public quoteEntityMembership(memberCount: number, entityYear: number): FeeQuote {
    this.assertNonNegativeInteger(memberCount, 'memberCount');
    if (!Number.isInteger(entityYear) || entityYear < 1) {
      throw new RangeError('entityYear must be a positive integer');
    }

    return entityYear === 1
      ? { usd: memberCount * this.FIRST_YEAR_MEMBER_FEE_USD, io: 0 }
      : { usd: 0, io: memberCount * this.RENEWAL_MEMBER_FEE_IO };
  }

  private resolveBaseUrl(baseUrl?: string): string {
    if (typeof baseUrl === 'string' && baseUrl.trim()) {
      return baseUrl.trim();
    }
    if (typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin;
    }
    return 'https://iopic.world';
  }

  private assertNonNegativeInteger(value: number, name: string): void {
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError(`${name} must be a non-negative integer`);
    }
  }

  /**
   * State 1: Initialize Self (The 5 IO$ Gate)
   */
  public initializeSelf(node: NodeState): { success: boolean; state: NodeState; log: string } {
    if (node.isInitialized) {
      return { success: false, state: node, log: 'NODE_ALREADY_GROUNDED_IN_FABRIC' };
    }
    if (node.availableEnergy < this.INIT_SELF_STAKE) {
      return { success: false, state: node, log: 'INSUFFICIENT_INITIALIZATION_STAKE' };
    }

    // Generate the 16-thread bus line identifiers
    const ignitedThreads = Array.from(
      { length: this.MAX_THREADS },
      (_, i) => `THREAD_${(i + 1).toString().padStart(2, '0')}`
    );

    const updatedState = {
      ...node,
      availableEnergy: node.availableEnergy - this.INIT_SELF_STAKE,
      isInitialized: true,
      activeThreads: ignitedThreads
    };

    return {
      success: true,
      state: updatedState,
      log: 'SUCCESS // SELF_OCCUPIED // THREADS_IGNITED'
    };
  }

  /**
   * State 2: Connect to Peer (The 10 IO$ Gate)
   */
  public connectToPeer(node: NodeState): { success: boolean; state: NodeState; log: string } {
    if (!node.isInitialized) {
      return { success: false, state: node, log: 'DENIED // SELF_MUST_BE_INITIALIZED_FIRST' };
    }
    if (node.isPaired) {
      return { success: false, state: node, log: 'NODE_ALREADY_RESONATING_WITH_PEER' };
    }
    if (node.availableEnergy < this.PEER_LINK_STAKE) {
      return { success: false, state: node, log: 'INSUFFICIENT_PEER_RESONANCE_ENERGY' };
    }

    const updatedState = {
      ...node,
      availableEnergy: node.availableEnergy - this.PEER_LINK_STAKE,
      isPaired: true,
      activeThreads: [...node.activeThreads]
    };

    return {
      success: true,
      state: updatedState,
      log: 'SUCCESS // BS-MOLECULE_FORMED // VELOCITY_UPGRADED_2.2X'
    };
  }

  /**
   * State 3: Connect the "No-No" (The 20 IO$ High-Noise Bridge)
   */
  public connectExternalBridge(node: NodeState): {
    success: boolean;
    state: NodeState;
    log: string;
  } {
    if (!node.isPaired) {
      return {
        success: false,
        state: node,
        log: 'DENIED // MUST_ESTABLISH_PEER_RESONANCE_BEFORE_BRIDGING'
      };
    }
    if (node.availableEnergy < this.EXTERNAL_BRIDGE_STAKE) {
      return { success: false, state: node, log: 'INSUFFICIENT_SHIELD_OVERDRIVE_RESOURCES' };
    }

    const updatedState = {
      ...node,
      availableEnergy: node.availableEnergy - this.EXTERNAL_BRIDGE_STAKE,
      isExternalBridgeActive: true,
      activeThreads: [...node.activeThreads]
    };

    return {
      success: true,
      state: updatedState,
      log: 'WARNING // EXTERNAL_BRIDGE_LOCKED // SHIELD_OPERATING_AT_MAX_ISOLATION'
    };
  }

  /**
   * State 3 (eSIM Variant): Provision Trackerless Cellular Data (The 20 IO$ Gate)
   * Overrides perimeter containment to provision dark data lines.
   */
  public async connectESIMBridge(
    node: NodeState,
    dataGB: number = 10
  ): Promise<{
    success: boolean;
    state: NodeState;
    log: string;
    lpaString?: string;
  }> {
    if (!node.isPaired) {
      return {
        success: false,
        state: node,
        log: 'DENIED // MUST_ESTABLISH_PEER_RESONANCE_BEFORE_BRIDGING'
      };
    }
    if (node.availableEnergy < this.EXTERNAL_BRIDGE_STAKE) {
      return {
        success: false,
        state: node,
        log: 'INSUFFICIENT_SHIELD_OVERDRIVE_RESOURCES'
      };
    }

    const response = await eSIMEngine.provisionDataProfile({
      nodeSUID: node.nodeSUID,
      dataAllocationGB: dataGB,
      currentIoBalance: node.availableEnergy
    });

    if (!response.success) {
      return { success: false, state: node, log: response.status };
    }

    const updatedState = {
      ...node,
      availableEnergy: node.availableEnergy - this.EXTERNAL_BRIDGE_STAKE,
      isExternalBridgeActive: true,
      activeThreads: [...node.activeThreads]
    };

    return {
      success: true,
      state: updatedState,
      log: response.status,
      lpaString: response.lpaString
    };
  }
}

export const ValueMesh = new ValueMeshEngine();
