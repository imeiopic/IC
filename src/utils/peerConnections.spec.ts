import { describe, it, expect } from 'vitest';
import { buildPeerConnectionId, buildPeerHandshakeUrl, extractPeerIdFromUrl } from './peerConnections';

describe('extractPeerIdFromUrl', () => {
  it('returns the peerId from a scanned QR URL', () => {
    const peerId = extractPeerIdFromUrl('https://example.com/peer-connect?peerId=peer-123');

    expect(peerId).toBe('peer-123');
  });

  it('returns null for malformed or non-peer URLs', () => {
    expect(extractPeerIdFromUrl('not-a-url')).toBeNull();
    expect(extractPeerIdFromUrl('https://example.com/peer-connect')).toBeNull();
  });
});

describe('buildPeerHandshakeUrl', () => {
  it('builds a QR handshake URL with a peerId and timestamp', () => {
    const url = buildPeerHandshakeUrl('peer-123', 'https://example.com');

    expect(url).toContain('https://example.com/peer-scan');
    expect(url).toContain('peerId=peer-123');
    expect(url).toContain('ts=');
  });
});

describe('buildPeerConnectionId', () => {
  it('creates a stable document id independent of participant order', () => {
    expect(buildPeerConnectionId('user-a', 'user-b')).toBe('user-a_user-b');
    expect(buildPeerConnectionId('user-b', 'user-a')).toBe('user-a_user-b');
  });
});
