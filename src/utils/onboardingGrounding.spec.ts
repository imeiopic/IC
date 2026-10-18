import { describe, expect, it } from 'vitest';
import { formatLocationLabel, buildConnectionPulseSummary, buildGroundingContextSummary } from './onboardingGrounding';

describe('onboarding grounding helpers', () => {
  it('formats a location label from city and region', () => {
    expect(formatLocationLabel({ city: 'Cleveland', region: 'Ohio', lat: 41.5, lng: -81.7, locality: 'US:Cleveland' })).toBe('Cleveland, Ohio');
  });

  it('builds a pulse summary with bluetooth and wifi state', () => {
    const summary = buildConnectionPulseSummary({
      bluetooth: { supported: true, available: true, status: 'AVAILABLE' },
      wifi: { supported: true, networkType: 'wifi', downlink: 12, local: true, status: 'LOCAL_WIFI' },
      selfGroundingPurchased: true,
    });

    expect(summary.bluetooth).toBe('BLUETOOTH_READY');
    expect(summary.wifi).toBe('WIFI_CONNECTED');
    expect(summary.selfGrounding).toBe('SELF_GROUNDING_PURCHASED');
  });

  it('returns unavailable markers when bluetooth and wifi are both unavailable', () => {
    const summary = buildConnectionPulseSummary({
      bluetooth: { supported: false, available: false, status: 'BLUETOOTH_UNAVAILABLE' },
      wifi: { supported: false, local: false, status: 'WIFI_UNAVAILABLE' },
    });

    expect(summary.bluetooth).toBe('BLUETOOTH_UNAVAILABLE');
    expect(summary.wifi).toBe('NETWORK_OFFLINE');
    expect(summary.selfGrounding).toBe('SELF_GROUNDING_PENDING');
  });

  it('does not label a generic online connection as Wi-Fi', () => {
    const summary = buildConnectionPulseSummary({
      wifi: { supported: false, online: true, status: 'NETWORK_ONLINE' },
    });

    expect(summary.wifi).toBe('NETWORK_ONLINE');
  });

  it('describes whether a grounded identity is acting as a person or a business representative', () => {
    const summary = buildGroundingContextSummary({
      role: 'BUSINESS_REPRESENTATIVE',
      businessEntityName: 'Northwind Labs',
      authority: 'AUTHORIZED_OPERATOR',
      selfGroundingPurchased: true,
    });

    expect(summary).toContain('BUSINESS_REPRESENTATIVE');
    expect(summary).toContain('AUTHORIZED_OPERATOR');
    expect(summary).toContain('SELF_GROUNDING_PURCHASED');
  });
});
