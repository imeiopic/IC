// src/services/peerGroundingService.ts
import { useSettingStore } from '@/composable/useSettingStore';
import { ensureGoogleMapsLoaded } from '@/utils/googleMaps';

export const handlePeerHandshake = async (peerNodeId: string, telemetry: { lat: number, lng: number }) => {
  const settings = useSettingStore();
  
  if (settings.networkLockdown) {
    console.warn(`[SHIELD] Handshake blocked for ${peerNodeId}: Lockdown Active`);
    return false;
  }

  console.log(`[DIC] Establishing peer link with ${peerNodeId}...`);
  await ensureGoogleMapsLoaded();

  return true;
};