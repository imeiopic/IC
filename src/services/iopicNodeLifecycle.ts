import type {
  IopicNodeRecord,
  NodeLifecycleState,
  ReclamationPath,
} from '../types/iopicNode';

export interface IopicNodeTransitionContext {
  attestationVerified?: boolean;
  consentSigned?: boolean;
  anchorLocked?: boolean;
  meshHandshakeOk?: boolean;
  plannedRetirement?: boolean;
  maintenanceWindowReached?: boolean;
  stewardshipRevoked?: boolean;
  inFlightStateSettled?: boolean;
  reclamationPath?: ReclamationPath;
  custodianOrFacilityRef?: string;
  refurbishmentPassed?: boolean;
  nowIso?: string;
}

export interface IopicNodeTransitionResult {
  ok: boolean;
  record?: IopicNodeRecord;
  unmetGuardrails: string[];
}

const FULL_MESH_THREAD_COUNT = 16;

const nowIso = (context: IopicNodeTransitionContext): string =>
  context.nowIso ?? new Date().toISOString();

const validateProvisioningGrounded = (
  record: IopicNodeRecord,
  context: IopicNodeTransitionContext,
): string[] => {
  const unmet: string[] = [];
  if (!record.provenance.hardwareSerialHash) unmet.push('hardware identity hash');
  if (!record.provenance.originSubstrateSummary) unmet.push('R^2 provenance record');
  if (!record.stewardship.operatorId || !context.consentSigned) unmet.push('operator consent');
  if (!context.attestationVerified) unmet.push('attestation and peer/steward validation');
  if (record.stewardship.stewardPeerIds.length === 0) unmet.push('peer/steward attestations');
  return unmet;
};

const validateGroundedActive = (record: IopicNodeRecord, context: IopicNodeTransitionContext): string[] => {
  const unmet: string[] = [];
  const anchor = record.dimensions.earth.anchor;
  const epochLocked = Boolean(anchor.epochId)
    && anchor.epochId === record.dimensions.era.activeEpoch;
  if (!epochLocked || !context.anchorLocked) unmet.push('verified 4D geospatial/epoch anchor');
  if (
    !context.meshHandshakeOk
    || record.dimensions.ecosystem.meshThreadsActive !== FULL_MESH_THREAD_COUNT
  ) {
    unmet.push('16-thread mesh synchronization');
  }
  return unmet;
};

const validateActiveDraining = (context: IopicNodeTransitionContext): string[] => {
  const drainRequested =
    context.plannedRetirement
    || context.maintenanceWindowReached
    || context.stewardshipRevoked;
  return drainRequested ? [] : ['planned retirement, maintenance, or revoked consent'];
};

const validateDrainingRetired = (
  record: IopicNodeRecord,
  context: IopicNodeTransitionContext,
): string[] => {
  const unmet: string[] = [];
  if (!context.inFlightStateSettled) unmet.push('settled in-flight state');
  if (!context.reclamationPath) unmet.push('closed-loop reclamation path');
  if (!context.custodianOrFacilityRef) unmet.push('custodian or facility reference');
  if (record.reclamation?.completedAtIso) unmet.push('uncompleted reclamation record');
  return unmet;
};

const validateRetiredProvisioning = (
  record: IopicNodeRecord,
  context: IopicNodeTransitionContext,
): string[] => {
  const unmet: string[] = [];
  if (record.reclamation?.path !== 'REFURBISH_REPROVISION') {
    unmet.push('REFURBISH_REPROVISION reclamation path');
  }
  if (!context.refurbishmentPassed) unmet.push('refurbishment checks');
  if (!record.provenance.hardwareSerialHash) unmet.push('hardware provenance cycle');
  if (!context.attestationVerified) unmet.push('new stewardship attestation');
  if (!context.consentSigned) unmet.push('new operator consent');
  return unmet;
};

export const canTransitionIopicNode = (
  record: IopicNodeRecord,
  to: NodeLifecycleState,
  context: IopicNodeTransitionContext = {},
): IopicNodeTransitionResult => {
  let unmet: string[] = [];

  if (record.state === 'PROVISIONING' && to === 'GROUNDED') {
    unmet = validateProvisioningGrounded(record, context);
  } else if (record.state === 'GROUNDED' && to === 'ACTIVE_MESH') {
    unmet = validateGroundedActive(record, context);
  } else if (record.state === 'ACTIVE_MESH' && to === 'DRAINING') {
    unmet = validateActiveDraining(context);
  } else if (record.state === 'DRAINING' && to === 'RETIRED_RECLAMATION') {
    unmet = validateDrainingRetired(record, context);
  } else if (record.state === 'RETIRED_RECLAMATION' && to === 'PROVISIONING') {
    unmet = validateRetiredProvisioning(record, context);
  } else {
    unmet = [`transition ${record.state} -> ${to} is not permitted`];
  }

  return unmet.length === 0
    ? { ok: true, unmetGuardrails: [] }
    : { ok: false, unmetGuardrails: unmet };
};

export const transitionIopicNode = (
  record: IopicNodeRecord,
  to: NodeLifecycleState,
  context: IopicNodeTransitionContext = {},
): IopicNodeTransitionResult => {
  const eligibility = canTransitionIopicNode(record, to, context);
  if (!eligibility.ok) return eligibility;

  const timestamp = nowIso(context);
  let reclamation = record.reclamation;

  if (record.state === 'DRAINING' && to === 'RETIRED_RECLAMATION') {
    reclamation = {
      path: context.reclamationPath as ReclamationPath,
      initiatedAtIso: timestamp,
      custodianOrFacilityRef: context.custodianOrFacilityRef as string,
    };
  }

  if (record.state === 'RETIRED_RECLAMATION' && to === 'PROVISIONING') {
    reclamation = undefined;
  }

  return {
    ok: true,
    record: {
      ...record,
      state: to,
      reclamation,
      updatedAtIso: timestamp,
    },
    unmetGuardrails: [],
  };
};
