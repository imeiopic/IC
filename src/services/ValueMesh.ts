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

export type EntityPaymentAcceptance = 'IO_ONLY' | 'FIAT_BANK_TRANSFER_ONLY';

export interface EntityPaymentAttempt {
  acceptance: EntityPaymentAcceptance;
  currency: 'USD' | 'IO$';
  settlementMethod: 'FIAT_BANK_TRANSFER' | 'IO_BANK_TRANSFER';
  payerHasFiatBank: boolean;
  entityHasFiatBank: boolean;
}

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
    if (!request.targetSUID.trim()) {
      throw new RangeError('The unbanked target must have a node SUID');
    }
    if (request.targetHasBankAccount) {
      throw new RangeError('Sponsored grounding is only for nodes without a bank account');
    }

    if (request.sponsors.length !== 1 && request.sponsors.length !== 2) {
      throw new RangeError('Sponsored grounding requires one or two sponsors');
    }

    const sponsorIds = request.sponsors.map((sponsor) => sponsor.nodeSUID);
    if (
      sponsorIds.some((nodeSUID) => !nodeSUID.trim() || nodeSUID === request.targetSUID) ||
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

    if (
      !request.anchor.nodeSUID.trim() ||
      request.anchor.nodeSUID === request.targetSUID ||
      request.anchor.groundingTierUsd !== 10
    ) {
      throw new RangeError('The routing anchor must be a node grounded at the $10 tier');
    }
    if (request.anchor.connectionCount !== 0) {
      throw new RangeError('The routing anchor must have zero connections');
    }

    return { usd: 10, io: 0 };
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

  public validateEntityPayment(attempt: EntityPaymentAttempt): void {
    if (attempt.acceptance === 'FIAT_BANK_TRANSFER_ONLY') {
      if (attempt.currency !== 'USD') {
        throw new RangeError('This entity accepts fiat USD only');
      }
      if (attempt.settlementMethod !== 'FIAT_BANK_TRANSFER') {
        throw new RangeError('Fiat payments must use a bank-to-bank transfer');
      }
      if (!attempt.payerHasFiatBank || !attempt.entityHasFiatBank) {
        throw new RangeError('Both parties must have a linked fiat bank account');
      }
      return;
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
