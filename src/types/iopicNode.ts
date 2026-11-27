export type NodeLifecycleState =
  | 'PROVISIONING'
  | 'GROUNDED'
  | 'ACTIVE_MESH'
  | 'DRAINING'
  | 'RETIRED_RECLAMATION';

export type ReclamationPath =
  | 'REFURBISH_REPROVISION'
  | 'MODULAR_SPARES'
  | 'CLOSED_LOOP_RECYCLING'
  | 'DECOMMISSIONED_VERIFIED';

export interface GeoCoord4D {
  latitude: number;
  longitude: number;
  altitudeMeters: number;
  epochId: string;
  recordedAtIso: string;
}

export interface HardwareProvenance {
  nodeId: string;
  hardwareSerialHash: string;
  originSubstrateSummary: string;
  estimatedEmbargoGramsCO2e?: number;
  expectedServiceEpochs: number;
  repairabilityScore?: number;
}

export interface ConsentAndStewardship {
  operatorId: string;
  stewardPeerIds: string[];
  consentGrantedAtIso: string;
  maxDutyCyclePercent: number;
  thermalCeilingCelsius: number;
  ecologicalPauseEnabled: boolean;
}

export interface FourDimensionalTelemetry {
  era: {
    activeEpoch: string;
    scheduledMaintenanceWindowUtc?: string;
    epochUptimeRatio: number;
  };
  earth: {
    anchor: GeoCoord4D;
    localPowerSource: 'SOLAR' | 'WIND' | 'HYDRO' | 'GRID_MIX' | 'HYBRID';
    ambientTempCelsius?: number;
    localEcologicalAlert?: boolean;
  };
  economy: {
    settlementMode: 'DIRECT_P2P' | 'STEWARDSHIP_CREDIT' | 'NON_EXTRACTIVE_CLEAR';
    cumulativeUtilityUnits: number;
    unmediatedFeeRatio: number;
  };
  ecosystem: {
    meshThreadsActive: number;
    peerAttestationCount: number;
    communityStatus: 'HEALTHY' | 'THROTTLED' | 'MAINTENANCE' | 'OFFLINE';
  };
}

export interface IopicNodeRecord {
  schemaVersion: '1.0.0';
  domain: 'iopic.world';
  equationAnchor: 'I = VR^2';
  state: NodeLifecycleState;
  provenance: HardwareProvenance;
  stewardship: ConsentAndStewardship;
  dimensions: FourDimensionalTelemetry;
  reclamation?: {
    path: ReclamationPath;
    initiatedAtIso: string;
    completedAtIso?: string;
    custodianOrFacilityRef: string;
  };
  updatedAtIso: string;
}
