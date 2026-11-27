import { describe, expect, it } from 'vitest';
import type { IopicNodeRecord } from '../types/iopicNode';
import { canTransitionIopicNode, transitionIopicNode } from './iopicNodeLifecycle';

const createNode = (state: IopicNodeRecord['state'] = 'PROVISIONING'): IopicNodeRecord => ({
  schemaVersion: '1.0.0',
  domain: 'iopic.world',
  equationAnchor: 'I = VR^2',
  state,
  provenance: {
    nodeId: 'node-01',
    hardwareSerialHash: 'serial-hash',
    originSubstrateSummary: 'Recovered Earth substrate',
    expectedServiceEpochs: 8,
  },
  stewardship: {
    operatorId: 'operator-01',
    stewardPeerIds: ['peer-01', 'peer-02'],
    consentGrantedAtIso: '2026-11-27T00:00:00.000Z',
    maxDutyCyclePercent: 80,
    thermalCeilingCelsius: 72,
    ecologicalPauseEnabled: true,
  },
  dimensions: {
    era: {
      activeEpoch: 'epoch-001',
      epochUptimeRatio: 0.99,
    },
    earth: {
      anchor: {
        latitude: 0,
        longitude: 0,
        altitudeMeters: 10,
        epochId: 'epoch-001',
        recordedAtIso: '2026-11-27T00:00:00.000Z',
      },
      localPowerSource: 'SOLAR',
    },
    economy: {
      settlementMode: 'DIRECT_P2P',
      cumulativeUtilityUnits: 100,
      unmediatedFeeRatio: 0,
    },
    ecosystem: {
      meshThreadsActive: 16,
      peerAttestationCount: 2,
      communityStatus: 'HEALTHY',
    },
  },
  updatedAtIso: '2026-11-27T00:00:00.000Z',
});

describe('iopic node lifecycle', () => {
  it('grounds a node only with provenance, consent, and attestation', () => {
    const node = createNode();
    const result = transitionIopicNode(node, 'GROUNDED', {
      attestationVerified: true,
      consentSigned: true,
      nowIso: '2026-11-27T01:00:00.000Z',
    });
    expect(result.ok).toBe(true);
    expect(result.record?.state).toBe('GROUNDED');
  });

  it('rejects grounding without the required guardrails', () => {
    const result = canTransitionIopicNode(createNode(), 'GROUNDED');
    expect(result.ok).toBe(false);
    expect(result.unmetGuardrails).toContain('operator consent');
  });

  it('requires a 4D epoch anchor and 16-thread mesh handshake', () => {
    const node = createNode('GROUNDED');
    node.dimensions.ecosystem.meshThreadsActive = 8;
    const result = canTransitionIopicNode(node, 'ACTIVE_MESH', {
      anchorLocked: true,
      meshHandshakeOk: true,
    });
    expect(result.ok).toBe(false);
    expect(result.unmetGuardrails).toContain('16-thread mesh synchronization');
  });

  it('drains only for a retirement, maintenance, or consent-revocation trigger', () => {
    expect(canTransitionIopicNode(createNode('ACTIVE_MESH'), 'DRAINING').ok).toBe(false);
    expect(canTransitionIopicNode(createNode('ACTIVE_MESH'), 'DRAINING', {
      stewardshipRevoked: true,
    }).ok).toBe(true);
  });

  it('retires only after state settlement and assigns a reclamation path', () => {
    const result = transitionIopicNode(createNode('DRAINING'), 'RETIRED_RECLAMATION', {
      inFlightStateSettled: true,
      reclamationPath: 'MODULAR_SPARES',
      custodianOrFacilityRef: 'facility-01',
      nowIso: '2026-11-27T02:00:00.000Z',
    });
    expect(result.ok).toBe(true);
    expect(result.record?.reclamation).toEqual({
      path: 'MODULAR_SPARES',
      initiatedAtIso: '2026-11-27T02:00:00.000Z',
      custodianOrFacilityRef: 'facility-01',
    });
  });

  it('allows refurbishment reprovisioning only for the closed refurbish loop', () => {
    const node = createNode('RETIRED_RECLAMATION');
    node.reclamation = {
      path: 'REFURBISH_REPROVISION',
      initiatedAtIso: '2026-11-27T02:00:00.000Z',
      custodianOrFacilityRef: 'facility-01',
    };
    const result = transitionIopicNode(node, 'PROVISIONING', {
      refurbishmentPassed: true,
      attestationVerified: true,
      consentSigned: true,
    });
    expect(result.ok).toBe(true);
    expect(result.record?.state).toBe('PROVISIONING');
    expect(result.record?.reclamation).toBeUndefined();
  });
});
