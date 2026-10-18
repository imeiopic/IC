import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import * as functions from 'firebase-functions';

const app = getApps().length ? getApps()[0] : initializeApp();
const db = getFirestore(app);
const sovereignSecret = process.env.IOPIC_SOVEREIGN_SECRET || 'iopic-sovereign-default-secret';
const defaultClusterId = process.env.IOPIC_CLUSTER_ID || 'cluster_global_genesis';

const normalizeString = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

const hashThreadState = (thread: Record<string, unknown>, clusterId: string) => {
  const material = `${clusterId}|${thread.id ?? 'unknown'}|${thread.name ?? ''}|${thread.load ?? 0}|${thread.state ?? ''}|${thread.tier ?? ''}`;
  return createHash('sha256').update(material).digest('hex');
};

const buildSignedToken = (nodeId: string, level: string) => {
  const header = Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'HS256' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({
    nodeId,
    level,
    iss: 'iopic.world',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60,
  })).toString('base64url');
  const signature = createHmac('sha256', sovereignSecret).update(`${header}.${payload}`).digest('base64url');

  return `${header}.${payload}.${signature}`;
};

const verifySignedToken = (token: string) => {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [header, payload, signature] = parts;
  const expectedSignature = createHmac('sha256', sovereignSecret).update(`${header}.${payload}`).digest('base64url');

  const expectedBuffer = Buffer.from(expectedSignature);
  const signatureBuffer = Buffer.from(signature);

  if (expectedBuffer.length !== signatureBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(expectedBuffer, signatureBuffer)) {
    return null;
  }

  try {
    const decodedPayload = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
      nodeId?: string;
      level?: string;
      iss?: string;
    };

    if (decodedPayload.iss !== 'iopic.world') {
      return null;
    }

    if (typeof decodedPayload.exp === 'number' && decodedPayload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return decodedPayload;
  } catch {
    return null;
  }
};

const assertEquationOfState = (intensity: number, vision: number, resistance: number) => {
  if (!Number.isFinite(intensity) || !Number.isFinite(vision) || !Number.isFinite(resistance)) {
    return false;
  }

  const expected = vision * Math.pow(resistance, 2);
  return Math.abs(intensity - expected) <= 0.5;
};

export const authNodeHandshake = functions.https.onRequest(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const nodeId = normalizeString(payload.nodeId);
  const nodeKey = normalizeString(payload.nodeKey || payload.publicKey || payload.key);
  const level = normalizeString(payload.level || 'Level 2');

  if (!nodeId || !nodeKey) {
    res.status(400).json({ ok: false, error: 'nodeId and nodeKey are required.' });
    return;
  }

  try {
    const registrySnapshot = await db.collection('respectProtocolRegistry').doc(nodeId).get();
    const registryRecord = registrySnapshot.data();

    if (!registrySnapshot.exists || !registryRecord) {
      res.status(401).json({ ok: false, error: 'Unknown node in the Respect Protocol registry.' });
      return;
    }

    const registryNodeKey = normalizeString(registryRecord.nodeKey || registryRecord.publicKey || registryRecord.key);
    const registryLevel = normalizeString(registryRecord.level || 'Level 2');
    const isAuthorized = registryNodeKey && registryNodeKey === nodeKey;
    const isLevelAllowed = !registryLevel || registryLevel === level || registryLevel === 'Level 3';

    if (!isAuthorized || !isLevelAllowed) {
      res.status(401).json({ ok: false, error: 'Node key validation failed for the Respect Protocol registry.' });
      return;
    }

    const token = buildSignedToken(nodeId, level);
    const expiresAt = Math.floor(Date.now() / 1000) + 60;

    await db.collection('nodeHandshakeLog').add({
      nodeId,
      level,
      verified: true,
      authenticatedAt: FieldValue.serverTimestamp(),
      expiresAt,
      source: 'firebase-cloud-function',
    });

    res.status(200).json({
      ok: true,
      nodeId,
      level,
      token,
      expiresAt,
      message: 'Sovereign node authenticated and telemetry stream authorized.',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown authentication error';
    res.status(500).json({ ok: false, error: message });
  }
});

export const ingestTelemetry = functions.https.onRequest(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const intensity = Number(payload.intensity ?? payload.I ?? 0);
  const vision = Number(payload.vision ?? payload.V ?? 0);
  const resistance = Number(payload.resistance ?? payload.R2 ?? payload.R ?? 0);
  const clusterId = normalizeString(payload.clusterId || payload.cluster || defaultClusterId) || defaultClusterId;
  const logId = normalizeString(payload.logId || `telemetry_${Date.now()}`) || `telemetry_${Date.now()}`;
  const sovereignVision = normalizeString(payload.sovereignVision || '0001 (Active)') || '0001 (Active)';
  const substrateResistance = normalizeString(payload.substrateResistance || payload.R2Label || '0000 (Earth Stable)') || '0000 (Earth Stable)';
  const systemStatus = normalizeString(payload.systemStatus || 'VERIFIED SECURE') || 'VERIFIED SECURE';
  const realityStateCounter = normalizeString(payload.realityStateCounter || '1111111111111111') || '1111111111111111';
  const threads = Array.isArray(payload.threads) ? payload.threads.map((thread) => {
    const entry = typeof thread === 'object' && thread ? thread as Record<string, unknown> : {};
    return {
      id: Number(entry.id ?? 0),
      name: normalizeString(entry.name || 'Unnamed Thread') || 'Unnamed Thread',
      tier: normalizeString(entry.tier || 'Tier 1: Substrate') || 'Tier 1: Substrate',
      color: normalizeString(entry.color || '#38BDF8') || '#38BDF8',
      load: Number(entry.load ?? 0),
      state: normalizeString(entry.state || 'STABLE') || 'STABLE',
      securityHash: hashThreadState(entry, clusterId),
    };
  }) : [];

  const equationOfState = {
    intensity,
    sovereignVision,
    substrateResistance,
    expected: vision * Math.pow(resistance, 2),
    actual: intensity,
    valid: assertEquationOfState(intensity, vision, resistance),
  };

  const telemetryPacket = {
    timestamp: FieldValue.serverTimestamp(),
    epoch: Date.now(),
    realityStateCounter,
    systemStatus,
    intensity,
    sovereignVision,
    substrateResistance,
    equationOfState,
    threads,
    clusterId,
    receivedAt: FieldValue.serverTimestamp(),
  };

  if (!Number.isFinite(intensity) || !Number.isFinite(vision) || !Number.isFinite(resistance)) {
    res.status(422).json({ ok: false, error: 'Telemetry packet is incomplete or malformed.' });
    return;
  }

  if (!equationOfState.valid) {
    res.status(422).json({
      ok: false,
      error: 'Telemetry violates the Equation of State contract: I = V * R^2.',
      equationOfState,
    });
    return;
  }

  try {
    const clusterRef = db.collection('vre_clusters').doc(clusterId);
    await clusterRef.set({
      clusterName: 'Genesis Mesh Cluster',
      referenceFrame: 'Level 3: Community Cluster',
      substrateAnchor: '0000',
      activeStatus: true,
      lastSynchronized: FieldValue.serverTimestamp(),
    }, { merge: true });

    const docRef = clusterRef.collection('telemetry_logs').doc(logId);
    await docRef.set(telemetryPacket);

    await db.collection('meshState').doc('current').set({
      clusterId,
      lastTelemetryAt: FieldValue.serverTimestamp(),
      lastIntensity: intensity,
      lastVision: vision,
      lastResistance: resistance,
      realityStateCounter,
      threads,
      systemStatus,
    }, { merge: true });

    res.status(200).json({
      ok: true,
      clusterId,
      recordId: docRef.id,
      equationOfState,
      message: 'Telemetry accepted into the immutable citizen audit ledger.',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown ingestion error';
    res.status(500).json({ ok: false, error: message });
  }
});

export const handleKernelDefense = functions.https.onRequest(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const intensity = Number(payload.intensity ?? 0);
  const resistance = Number(payload.substrateResistance ?? payload.resistance ?? 0);
  const threatLevel = payload.threatLevel ||
    (intensity >= 95 || resistance >= 90 ? 'critical' : intensity >= 85 ? 'warning' : 'stable');

  const shouldPurge = intensity >= 95 || resistance >= 90 || payload.eventType === 'drift-detected';
  const eventEntry = {
    eventType: payload.eventType || 'kernel-defense-check',
    threatLevel,
    intensity,
    substrateResistance: resistance,
    threads: payload.threads || [],
    summary: payload.summary || 'Kernel defense protocol reviewed for mesh integrity.',
    requiresPurge: shouldPurge,
    createdAt: FieldValue.serverTimestamp(),
  };

  try {
    const docRef = await db.collection('kernelDefenseEvents').add(eventEntry);

    if (shouldPurge) {
      await db.collection('ecosystemSignals').add({
        signal: 'EMERGENCY_PURGE',
        target: 'all-connected-nodes',
        eventId: docRef.id,
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    res.status(200).json({
      ok: true,
      eventId: docRef.id,
      requiresPurge: shouldPurge,
      threatLevel,
      action: shouldPurge
        ? 'Emergency kernel defense purge broadcast dispatched to the mesh.'
        : 'Kernel integrity remains within safe operational thresholds.',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown defense event error';
    res.status(500).json({ ok: false, error: message });
  }
});

export const ingestTelemetryLogs = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'METHOD_NOT_ALLOWED: Use POST for telemetry ingestion.' });
    return;
  }

  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'UNAUTHORIZED: Sovereign node authentication required.' });
      return;
    }

    const token = authHeader.replace(/^Bearer\s+/i, '');
    const decodedToken = await getAuth().verifyIdToken(token);

    if (decodedToken.vre_role !== 'SYSTEM_TELEMETRY_ENGINE') {
      res.status(403).json({ error: 'FORBIDDEN: Insufficient privileges for mesh telemetry ingestion.' });
      return;
    }

    const { clusterId, packets } = req.body || {};
    if (!clusterId || !Array.isArray(packets) || packets.length === 0) {
      res.status(400).json({ error: 'INVALID_PAYLOAD: clusterId and non-empty packets array required.' });
      return;
    }

    const batch = db.batch();
    const clusterRef = db.collection('vre_clusters').doc(clusterId);

    batch.set(clusterRef, {
      clusterName: `Substrate Hub ${clusterId}`,
      referenceFrame: 'Level 3: Community Cluster',
      substrateAnchor: '0000',
      activeStatus: true,
      lastSynchronized: FieldValue.serverTimestamp(),
    }, { merge: true });

    const telemetryCollectionRef = clusterRef.collection('telemetry_logs');

    packets.forEach((packet: Record<string, any>) => {
      const newLogRef = telemetryCollectionRef.doc();
      const intensity = Number(packet.intensity ?? 0);
      const vision = Number(packet.vision ?? packet.V ?? 0);
      const resistance = Number(packet.resistance ?? packet.R2 ?? packet.R ?? 0);
      const systemStatus = normalizeString(packet.systemStatus || 'VERIFIED SECURE') || 'VERIFIED SECURE';
      const realityStateCounter = normalizeString(packet.realityStateCounter || '1111111111111111') || '1111111111111111';
      const sovereignVision = normalizeString(packet.sovereignVision || '0001 (Active)') || '0001 (Active)';
      const substrateResistance = normalizeString(packet.substrateResistance || packet.R2Label || '0000 (Earth Stable)') || '0000 (Earth Stable)';
      const threads = Array.isArray(packet.threads) ? packet.threads.map((thread: Record<string, any>) => ({
        id: Number(thread.id ?? 0),
        name: normalizeString(thread.name || 'Unnamed Thread') || 'Unnamed Thread',
        tier: normalizeString(thread.tier || 'Tier 1: Substrate') || 'Tier 1: Substrate',
        color: normalizeString(thread.color || '#38BDF8') || '#38BDF8',
        load: Number(thread.load ?? 0),
        state: normalizeString(thread.state || 'STABLE') || 'STABLE',
        securityHash: thread.securityHash || hashThreadState(thread, clusterId),
      })) : [];

      const equation = {
        intensity,
        sovereignVision,
        substrateResistance,
        expected: vision * Math.pow(resistance, 2),
        actual: intensity,
        valid: assertEquationOfState(intensity, vision, resistance),
      };

      if (!equation.valid) {
        throw new Error(`Telemetry packet violates Equation of State: I = V * R^2 for cluster ${clusterId}`);
      }

      batch.set(newLogRef, {
        timestamp: FieldValue.serverTimestamp(),
        epoch: Number(packet.timestamp || Date.now()),
        realityStateCounter,
        systemStatus,
        intensity,
        sovereignVision,
        substrateResistance,
        equationOfState: equation,
        threads,
        securityHash: packet.securityHash || `mesh:${clusterId}:${newLogRef.id}`,
      });
    });

    await batch.commit();

    res.status(200).json({
      status: 'SUCCESS',
      ingestedCount: packets.length,
      clusterId,
      motto: '1 World, 1 People, 1 Goal, 1 Reality!',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'INTERNAL_SERVER_ERROR';
    res.status(500).json({ error: 'INTERNAL_SERVER_ERROR', details: message });
  }
});

export const verifyNodeToken = (token: string) => verifySignedToken(token);
