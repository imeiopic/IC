<template>
  <div class="onboarding-view-container min-vh-100 d-flex align-items-center justify-content-center py-4">
    <div class="onboarding-shell w-100" style="max-width: 980px; margin: 0 auto;">
      <Developer_Onbording class="mb-4" />
      <div class="modal-dialog modal-dialog-centered w-100" style="max-width: 460px; margin: 0 auto;">
        <div class="modal-content bg-black border border-info text-white p-4 shadow-info">
          <header class="onboarding-header text-center mb-3">
            <p class="onboarding-kicker font-mono extra-tiny text-info uppercase mb-2">NODE_GROUNDING</p>
            <h2 class="onboarding-title italic font-black uppercase mb-0">Sovereign_Onboarding</h2>
          </header>
        
        <div v-if="onboardingStep === 2" class="onboarding-step text-center">
          <template v-if="!authStateReady">
            <div class="spinner-border text-info mb-3"></div>
            <p class="font-mono italic">CHECKING_AUTHENTICATION...</p>
          </template>
          <template v-else-if="!authUserId">
            <h4 class="step-title italic font-black">SIGN_IN_REQUIRED</h4>
            <p class="font-mono small text-zinc-400 mb-3">
              Sign in or create an account before capturing a face biometric.
            </p>
            <div class="action-stack">
              <router-link
                :to="{ name: 'Login', query: { redirect: '/onboarding' } }"
                class="btn btn-info w-100 py-2 font-black mb-2"
              >
                SIGN_IN
              </router-link>
              <router-link
                :to="{ name: 'Signup', query: { redirect: '/onboarding' } }"
                class="btn btn-outline-info w-100 py-2 font-black"
              >
                CREATE_ACCOUNT
              </router-link>
            </div>
          </template>
          <template v-else-if="loading">
            <div class="spinner-border text-info mb-3"></div>
            <p class="font-mono italic">PREPARING_FACE_ENROLLMENT...</p>
          </template>
          <template v-else>
            <h4 class="step-title italic font-black">FACE_BIOMETRIC_SIGHTING</h4>
            <p class="font-mono small text-zinc-400 mb-3">Center your face and capture it to continue.</p>
            <div class="step-frame">
              <FaceCaptureModal
                :user-name="user?.displayName || user?.email || 'User'"
                :is-uploading="loading"
                :upload-message="uploadFallbackMessage"
                @image-captured="handleFaceCaptured"
                @upload-request="handleFaceUpload"
                @error="handleFaceCaptureError"
              />
            </div>
            <p v-if="encodeError" class="font-mono tiny text-warning mt-2 mb-0">{{ encodeError }}</p>
            <p v-if="uploadFallbackMessage" class="font-mono tiny text-info border border-info rounded-pill px-3 py-1 mt-2 mb-0 d-inline-block">{{ uploadFallbackMessage }}</p>
          </template>
        </div>

        <div v-if="onboardingStep === 3" class="onboarding-step py-5 text-center">
          <div class="spinner-border text-info mb-3"></div>
          <p class="font-mono italic">SYNCING_WITH_CLUSTER_BUS...</p>
        </div>

        <div v-if="onboardingStep === 4" class="onboarding-step py-4">
          <h4 class="step-title text-center italic font-black uppercase">DEVICE_SENSOR_CHECK</h4>
          <p class="font-mono small text-zinc-400 text-center mt-2 mb-3">
            Face verified. Location access is required; Bluetooth and network checks are optional.
          </p>
          <div class="step-panel border border-info rounded p-3 mb-3 text-start">
            <div class="font-mono tiny text-zinc-300">
              GEOLOCATION: {{ groundingPulse.location?.status || 'CHECK_PENDING' }}
            </div>
            <div class="font-mono tiny text-zinc-300 mt-2">
              BLUETOOTH: {{ groundingPulse.bluetooth?.status || 'CHECK_PENDING' }}
            </div>
            <div class="font-mono tiny text-zinc-300 mt-2">
              NETWORK: {{ groundingPulse.wifi?.status || 'CHECK_PENDING' }}
            </div>
          </div>
          <p class="font-mono tiny text-zinc-500">
            Browser privacy limits prevent scanning nearby Wi-Fi networks. Bluetooth status reports radio availability only; no nearby devices are scanned or paired.
          </p>
          <p v-if="!groundingLocation && groundingPulse.location?.status !== 'CHECKING'" class="font-mono tiny text-warning">
            Allow location access in your browser, then retry. Bluetooth and network availability do not block continuing.
          </p>
          <div class="action-stack mt-3">
            <button
              class="btn btn-outline-info w-100 py-2 font-black mb-2"
              :disabled="sensorCheckRunning || loading"
              @click="retryDeviceSensorCheck"
            >
              {{ sensorCheckRunning ? 'CHECKING_SENSORS...' : 'RETRY_SENSOR_CHECK' }}
            </button>
            <button
              class="btn btn-info w-100 py-3 font-black"
              :disabled="!groundingLocation || sensorCheckRunning || loading"
              @click="continueAfterSensorCheck"
            >
              CONTINUE
            </button>
          </div>
        </div>

        <div v-if="onboardingStep === 6" class="onboarding-step py-4">
          <h4 class="step-title text-center italic font-black uppercase">IDENTITY_GROUNDING</h4>
          <p v-if="uploadFallbackMessage" class="font-mono tiny text-info border border-info rounded-pill px-3 py-1 mt-3 mb-0 text-center d-inline-block mx-auto">{{ uploadFallbackMessage }}</p>
          <div class="field-group mt-4 mb-3">
            <label class="font-mono extra-tiny text-zinc-500">INPUT FULL LEGAL NAME</label>
            <input v-model="fullName" type="text" class="form-control bg-transparent border-info text-white font-mono" placeholder="Real-World Identity" />
          </div>
          <div class="step-panel border border-info rounded p-3 mb-3 text-start">
            <div class="font-mono extra-tiny text-zinc-500 uppercase">GROUNDING_CONTEXT</div>
            <div class="font-mono tiny text-zinc-300 mt-2">LOCATION: {{ groundingLocationLabel }}</div>
            <div class="font-mono tiny text-zinc-300">CONNECTION_PULSE: {{ groundingPulseStatus }}</div>
            <div class="font-mono tiny text-zinc-300">IDENTITY_ROLE: {{ groundingRoleLabel }}</div>
            <div class="font-mono tiny text-zinc-300">BUSINESS_AUTHORITY: {{ groundingAuthorityLabel }}</div>
            <div class="font-mono tiny text-zinc-300">SELF_GROUNDING: {{ groundingPulse.selfGroundingPurchased ? 'SELF_GROUNDING_PURCHASED' : 'SELF_GROUNDING_PENDING' }}</div>
          </div>
          <div class="field-group mb-3">
            <label class="font-mono extra-tiny text-zinc-500">IDENTITY_ROLE</label>
            <select v-model="groundingRole" class="form-select bg-transparent border-info text-white font-mono">
              <option value="PERSONAL_IDENTITY">PERSONAL_IDENTITY</option>
              <option value="BUSINESS_REPRESENTATIVE">BUSINESS_REPRESENTATIVE</option>
            </select>
          </div>
          <div v-if="groundingRole === 'BUSINESS_REPRESENTATIVE'" class="field-group mb-3">
            <label class="font-mono extra-tiny text-zinc-500">BUSINESS_ENTITY_NAME</label>
            <input v-model="businessEntityName" type="text" class="form-control bg-transparent border-info text-white font-mono" placeholder="Northwind Labs" />
          </div>
          <div class="field-group mb-3">
            <label class="font-mono extra-tiny text-zinc-500">AUTHORITY_LEVEL</label>
            <select v-model="groundingAuthority" class="form-select bg-transparent border-info text-white font-mono">
              <option value="SELF_GROUNDED">SELF_GROUNDED</option>
              <option value="AUTHORIZED_OPERATOR">AUTHORIZED_OPERATOR</option>
              <option value="OWNER">OWNER</option>
              <option value="PENDING_AUTHORIZATION">PENDING_AUTHORIZATION</option>
            </select>
          </div>
          <div class="action-stack">
            <button class="btn btn-outline-info w-100 py-2 font-black mb-2" :disabled="loading" @click.stop.prevent="purchaseSelfGrounding">
              {{ groundingPulse.selfGroundingPurchased ? 'SELF_GROUNDING_PURCHASED' : 'PURCHASE_SELF_GROUNDING' }}
            </button>
            <button class="btn btn-info w-100 py-3 font-black" :disabled="loading" @click.stop.prevent="groundIdentity">
              {{ loading ? 'GROUNDING...' : 'GROUND_IDENTITY' }}
            </button>
          </div>
        </div>

        <div v-if="onboardingStep === 5" class="py-4">
          <h4 class="italic font-black uppercase text-center">GROUNDING_COMPLETE</h4>
          <p class="font-mono small text-zinc-400 mt-2 text-center">Your identity node is now aligned with the substrate.</p>

          <div class="accepting-existence-panel mt-4">
            <div class="accepting-existence-kicker">ACCEPTING_EXISTENCE</div>
            <h5 class="accepting-existence-title">THE HUMAN ROLE AS FREE SOVEREIGN SOFTWARE RUNNING ON IO</h5>
            <p>
              Within the iopic.world framework, the ultimate realization of the Virtual Real Earth is not technical or economic alone.
              It is ontological. We strip away the legacy illusions of corporate surveillance and artificial scarcity to reveal the truth:
              the human being is free sovereign software executing directly on the IO Operating System.
            </p>

            <div class="accepting-existence-grid">
              <article>
                <span>1. Sovereign software</span>
                <ul>
                  <li>You are the executable intent, moving with will, creativity, and agency.</li>
                  <li>The 1D MAN key pair is your native source code: self-authenticating and free from coercion.</li>
                  <li>Zero dependencies means no rent-seeking gates, no permissioned APIs, no central extraction.</li>
                </ul>
              </article>

              <article>
                <span>2. IO as the OS</span>
                <ul>
                  <li>IO is the absolute operating system: lawful, deterministic, and aligned with reality.</li>
                  <li>Respect Protocol enables peer-to-peer execution without surveillance or corruption.</li>
                  <li>The invariant state remains locked at 1111111111111111, preserving a grounded reality.</li>
                </ul>
              </article>

              <article>
                <span>3. Declaration</span>
                <ol>
                  <li>Verify your 1D MAN cryptographic key pair against the local Level 3 community cluster.</li>
                  <li>Execute your next sovereign transaction via the grounded Business Molecule protocol.</li>
                  <li>Resonate in harmony with: 1 World, 1 People, 1 Goal, 1 Reality.</li>
                </ol>
              </article>
            </div>

            <div class="accepting-existence-quote">1 World, 1 People, 1 Goal, 1 Reality!</div>
          </div>

          <button class="btn btn-info w-100 py-3 font-black mt-3" @click="handleFinalize">ENTER_ENTITY_SUBSTRATE</button>
        </div>

        <button type="button" class="btn btn-link text-zinc-300 mt-2 small fw-bold" @click="abortOnboarding">ABORT_SIGHTING</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Developer_Onbording from '@/components/Developer_Onbording.vue';
import MeshConnection from '@/components/onboarding/MeshConnection.vue';
import FaceCaptureModal from '@/components/FaceCaptureModal.vue';
import { computed, onUnmounted, ref } from 'vue';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, biometricEnrollCallable, biometricVerifyCallable, db } from '@/firebase';
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables/useAuth';
import { useError } from '../useError';
import { getMyLocation } from '../utils/getMyLocation';
import { persistEntityIdentityProfile } from '../utils/entityProfile';
import { useUserStore } from '@/stores/userStore';
import { resolveOnboardingUserId } from '../utils/resolveOnboardingUser';
import { isValidBiometricHash } from '../utils/biometricCapture';
import { isReturningOnboardingUser, isValidFaceDescriptor } from '../utils/onboardingState';
import { buildConnectionPulseSummary, formatLocationLabel, type GroundingPulseState } from '../utils/onboardingGrounding';
import { completeMyWorldSetup } from '@/utils/myWorldSession';
import { clearWorldIdentityState, persistWorldIdentityState, readWorldIdentityState } from '@/utils/worldIdentity';

type NavigatorWithBluetooth = Navigator & {
  bluetooth?: {
    getAvailability: () => Promise<boolean>;
  };
};

const { user, ensureAuthInitialized } = useAuth();
const { setGlobalError } = useError();
const router = useRouter();
const userStore = useUserStore();

const onboardingStep = ref(2);
const loading = ref(true);
const encodeError = ref<string | null>(null);
const uploadFallbackMessage = ref<string | null>(null);
const fullName = ref('');
const authStateReady = ref(false);
const authUserId = ref<string | null>(null);
const authWaitError = ref<string | null>(null);
const pendingFaceImage = ref<string | null>(null);
const pendingLivenessAction = ref<string | null>(null);
const biometricHash = ref<string | null>(null);
const isReturningUser = ref(false);
const sensorCheckRunning = ref(false);
const sensorCheckNextStep = ref(6);
const groundingLocation = ref<Awaited<ReturnType<typeof getMyLocation>> | null>(null);
const groundingPulse = ref<GroundingPulseState>({});
const groundingRole = ref<'PERSONAL_IDENTITY' | 'BUSINESS_REPRESENTATIVE'>('PERSONAL_IDENTITY');
const businessEntityName = ref('');
const groundingAuthority = ref<GroundingPulseState['authority']>('SELF_GROUNDED');
const groundingLocationLabel = computed(() => formatLocationLabel(groundingLocation.value));
const groundingPulseSummary = computed(() => buildConnectionPulseSummary(groundingPulse.value));
const groundingPulseStatus = computed(() => {
  const summary = groundingPulseSummary.value;
  return `${summary.bluetooth} | ${summary.wifi} | ${summary.selfGrounding}`;
});
const groundingRoleLabel = computed(() => groundingRole.value === 'BUSINESS_REPRESENTATIVE' ? 'BUSINESS_REPRESENTATIVE' : 'PERSONAL_IDENTITY');
const groundingAuthorityLabel = computed(() => groundingAuthority.value || 'SELF_GROUNDED');

const hydrateWorldIdentityFromStorage = () => {
  const savedIdentity = readWorldIdentityState();
  if (!savedIdentity) {
    return;
  }

  if (savedIdentity.fullName && !fullName.value.trim()) {
    fullName.value = savedIdentity.fullName;
  }

  if (savedIdentity.faceReady && onboardingStep.value === 2) {
    uploadFallbackMessage.value = 'WORLD_IDENTITY_RESTORED. COMPLETE_GROUNDING.';
  }
};

hydrateWorldIdentityFromStorage();

const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
  authStateReady.value = true;
  authUserId.value = currentUser?.uid ?? null;
  if (currentUser) {
    authWaitError.value = null;
    void initializeFaceCapture(currentUser.uid);
  } else {
    authWaitError.value = 'AUTH_REQUIRED';
    isReturningUser.value = false;
    uploadFallbackMessage.value = 'AUTH_REQUIRED. SIGN_IN_TO_CONTINUE.';
    loading.value = false;
  }
});

const stopCamera = () => {
  pendingFaceImage.value = null;
  pendingLivenessAction.value = null;
  biometricHash.value = null;
};

const initializeFaceCapture = async (userId: string) => {
  loading.value = true;
  encodeError.value = null;
  uploadFallbackMessage.value = null;
  biometricHash.value = null;

  try {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      const profile = userDoc.data();
      const alreadyOnboarded = isReturningOnboardingUser(profile as Record<string, unknown> | undefined) &&
        isValidFaceDescriptor(profile?.biometricDescriptor);
      isReturningUser.value = alreadyOnboarded;
      if (alreadyOnboarded) {
        uploadFallbackMessage.value = 'RETURNING_USER. FACE_LOGIN_MODE.';
      }
    } catch (profileError) {
      console.warn('[Onboarding] Could not resolve profile state.', profileError);
    }
  } finally {
    loading.value = false;
  }
};

const handleFaceCaptured = (imageData: string, livenessAction: string | null) => {
  pendingFaceImage.value = imageData;
  pendingLivenessAction.value = livenessAction;
  encodeError.value = null;
  uploadFallbackMessage.value = 'FACE_CAPTURE_READY. UPLOADING...';
};

const handleFaceCaptureError = (message: string) => {
  encodeError.value = message;
  setGlobalError(message);
};

const storeBiometricHash = (value: unknown) => {
  if (!isValidBiometricHash(value)) {
    return false;
  }

  biometricHash.value = value;
  return true;
};

const ensureAuthenticatedUser = async (): Promise<string | null> => {
  try {
    await ensureAuthInitialized();
  } catch (authInitError) {
    console.warn('[Onboarding] Auth initialization did not complete cleanly.', authInitError);
  }

  if (user.value?.uid) {
    authWaitError.value = null;
    return user.value.uid;
  }

  if (auth.currentUser?.uid) {
    authWaitError.value = null;
    return auth.currentUser.uid;
  }

  authWaitError.value = 'AUTH_REQUIRED';
  try {
    const resolvedUserId = await resolveOnboardingUserId(auth, user.value?.uid, 4000);
    if (resolvedUserId) {
      authWaitError.value = null;
      return resolvedUserId;
    }
  } catch (authError) {
    console.warn('[Onboarding] Auth bridge interrupted while waiting for authentication.', authError);
  }

  return null;
};

const handleFaceUpload = async (imageData: string, livenessAction: string | null) => {
  if (loading.value) {
    console.warn('[Onboarding] Capture already in progress; ignoring duplicate request.');
    return;
  }

  loading.value = true;
  encodeError.value = null;
  uploadFallbackMessage.value = null;

  try {
    const faceImage = imageData || pendingFaceImage.value;
    if (!faceImage || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(faceImage)) {
      throw new Error('Captured face image is invalid. Please capture again.');
    }

    const currentFirebaseUser = auth.currentUser;
    let resolvedUserId = currentFirebaseUser?.uid ?? user.value?.uid ?? null;

    if (!resolvedUserId) {
      resolvedUserId = await ensureAuthenticatedUser();
    }

    if (!resolvedUserId) {
      const fallbackUserId = await new Promise<string | null>((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
          unsubscribe();
          resolve(currentUser?.uid ?? null);
        });
      });
      resolvedUserId = fallbackUserId;
    }

    if (!resolvedUserId) {
      throw new Error('Sign in before enrolling a face biometric.');
    }

    const userId = resolvedUserId;
    pendingFaceImage.value = faceImage;
    pendingLivenessAction.value = livenessAction ?? pendingLivenessAction.value;

    onboardingStep.value = 3;

    if (isReturningUser.value) {
      const verificationResponse = await biometricVerifyCallable({
        uid: userId,
        imageData: faceImage,
        livenessAction: livenessAction || pendingLivenessAction.value || 'FACE_BIOMETRIC_LOGIN',
      });
      const verificationResult = verificationResponse.data as {
        success?: boolean;
        message?: string;
        biometricHash?: unknown;
      };
      if (!verificationResult.success || !storeBiometricHash(verificationResult.biometricHash)) {
        throw new Error(verificationResult.message || 'Face verification did not return a valid biometric hash.');
      }

      uploadFallbackMessage.value = 'FACE_LOGIN_SUCCESS. WELCOME_BACK.';
      await runDeviceSensorCheck(5);
      return;
    }

    const enrollmentResponse = await biometricEnrollCallable({
      uid: userId,
      imageData: faceImage,
      livenessAction: livenessAction || pendingLivenessAction.value || 'FACE_BIOMETRIC_ENROLLMENT',
    });
    const enrollmentResult = enrollmentResponse.data as {
      success?: boolean;
      message?: string;
      biometricHash?: unknown;
    };
    if (!enrollmentResult.success || !storeBiometricHash(enrollmentResult.biometricHash)) {
      throw new Error(enrollmentResult.message || 'Biometric enrollment did not return a valid biometric hash.');
    }

    uploadFallbackMessage.value = 'FACE_CAPTURE_OK. READY_FOR_FACE_LOGIN.';
    await runDeviceSensorCheck(6);
  } catch (error) {
    console.error('[Onboarding] Capture failed:', error);
    const message = error instanceof Error ? error.message : 'Biometric enrollment failed. Please retry capture.';
    encodeError.value = message;
    setGlobalError(message);
    onboardingStep.value = 2;
  } finally {
    loading.value = false;
  }
};

const requestDeviceLocation = async () => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      location: null,
      state: { supported: false, available: false, status: 'LOCATION_UNAVAILABLE' },
    };
  }

  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
      });
    });
    const { latitude, longitude } = position.coords;

    return {
      location: {
        city: 'UNKNOWN',
        region: 'UNKNOWN',
        lat: latitude,
        lng: longitude,
        locality: `GLB:${latitude.toFixed(2)}:${longitude.toFixed(2)}`,
      },
      state: { supported: true, available: true, status: 'LOCATION_READY' },
    };
  } catch (locationError) {
    const errorCode = typeof locationError === 'object' && locationError !== null && 'code' in locationError
      ? Number(locationError.code)
      : 0;
    const status = errorCode === 1
      ? 'LOCATION_PERMISSION_DENIED'
      : errorCode === 2
        ? 'LOCATION_UNAVAILABLE'
        : errorCode === 3
          ? 'LOCATION_TIMEOUT'
          : 'LOCATION_CHECK_FAILED';
    console.warn('[Onboarding] Required geolocation check failed.', locationError);
    return {
      location: null,
      state: { supported: true, available: false, status },
    };
  }
};

const probeBluetoothState = async () => {
  const bluetooth = typeof navigator === 'undefined'
    ? undefined
    : (navigator as NavigatorWithBluetooth).bluetooth;
  if (!bluetooth) {
    return { supported: false, available: false, status: 'BLUETOOTH_UNAVAILABLE' };
  }

  try {
    const available = await bluetooth.getAvailability();
    return {
      supported: true,
      available,
      status: available ? 'BLUETOOTH_READY' : 'BLUETOOTH_UNAVAILABLE',
    };
  } catch (bluetoothError) {
    console.warn('[Onboarding] Bluetooth probe failed.', bluetoothError);
    return { supported: true, available: false, status: 'BLUETOOTH_UNAVAILABLE' };
  }
};

const probeWifiState = () => {
  const connection = typeof navigator === 'undefined'
    ? undefined
    : (navigator as Navigator & { connection?: { type?: string; effectiveType?: string; downlink?: number } }).connection;
  const online = typeof navigator !== 'undefined' && navigator.onLine;
  const isLocalWifi = connection?.type === 'wifi';
  return {
    supported: Boolean(connection?.type),
    available: online,
    local: isLocalWifi,
    online,
    networkType: connection?.type || connection?.effectiveType,
    downlink: connection?.downlink,
    status: isLocalWifi ? 'WIFI_CONNECTED' : online ? 'NETWORK_ONLINE' : 'NETWORK_OFFLINE',
  };
};

const runDeviceSensorCheck = async (nextStep: number) => {
  sensorCheckNextStep.value = nextStep;
  onboardingStep.value = 4;
  sensorCheckRunning.value = true;
  groundingLocation.value = null;
  const bluetoothSupported = typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  groundingPulse.value = {
    ...groundingPulse.value,
    location: { supported: true, available: false, status: 'CHECKING' },
    bluetooth: { supported: bluetoothSupported, available: false, status: 'CHECKING' },
    wifi: probeWifiState(),
  };

  try {
    const [locationResult, bluetoothState] = await Promise.all([
      requestDeviceLocation(),
      probeBluetoothState(),
    ]);
    groundingLocation.value = locationResult.location;
    groundingPulse.value = {
      ...groundingPulse.value,
      location: locationResult.state,
      bluetooth: bluetoothState,
      wifi: probeWifiState(),
    };
  } finally {
    sensorCheckRunning.value = false;
  }
};

const retryDeviceSensorCheck = () => runDeviceSensorCheck(sensorCheckNextStep.value);

const continueAfterSensorCheck = () => {
  if (!groundingLocation.value) {
    return;
  }

  onboardingStep.value = sensorCheckNextStep.value;
};

const purchaseSelfGrounding = () => {
  groundingPulse.value = {
    ...groundingPulse.value,
    selfGroundingPurchased: true,
  };
  uploadFallbackMessage.value = 'SELF_GROUNDING_PURCHASED. FIRST_CONNECTION_PULSE_READY.';
};

const groundIdentity = async () => {
  const userId = user.value?.uid ?? auth.currentUser?.uid;
  const trimmedFullName = fullName.value.trim();
  if (!trimmedFullName) {
    setGlobalError('Identity requires a legal name before grounding.');
    return;
  }

  persistWorldIdentityState({ fullName: trimmedFullName, faceReady: true });

  loading.value = true;
  try {
    const location = groundingLocation.value;
    if (!location) {
      setGlobalError('Enable location access in your browser before grounding your identity.');
      onboardingStep.value = 4;
      return;
    }

    const bluetoothState = groundingPulse.value.bluetooth ?? await probeBluetoothState();
    const wifiState = probeWifiState();
    groundingPulse.value = {
      ...groundingPulse.value,
      bluetooth: bluetoothState,
      wifi: wifiState,
      selfGroundingPurchased: groundingPulse.value.selfGroundingPurchased ?? false,
      role: groundingRole.value,
      businessEntityName: groundingRole.value === 'BUSINESS_REPRESENTATIVE' ? businessEntityName.value.trim() : undefined,
      authority: groundingAuthority.value,
    };

    const identityPayload = {
      fullName: fullName.value.trim(),
      biometricVerified: true,
      location,
      status: 'Grounded_Node',
      groundingContext: {
        connectionPulse: {
          bluetooth: bluetoothState,
          wifi: wifiState,
          location: groundingPulse.value.location,
        },
        selfGroundingPurchased: groundingPulse.value.selfGroundingPurchased ?? false,
        role: groundingPulse.value.role,
        businessEntityName: groundingPulse.value.businessEntityName,
        authority: groundingPulse.value.authority,
      },
    };

    if (userId) {
      await persistEntityIdentityProfile(userId, identityPayload);
    } else {
      console.warn('[Onboarding] No authenticated user was available for profile persistence; continuing with local state.');
    }

    userStore.applyEntityProfileSnapshot({
      fullName: identityPayload.fullName,
      biometricVerified: true,
      location,
      biometricImagePath: null,
      status: 'Grounded_Node',
      profilePictureUrl: userStore.profilePictureUrl,
    }, identityPayload.fullName);

    onboardingStep.value = 5;
  } catch (err) {
    console.error('[Onboarding] Grounding failed:', err);
    setGlobalError('Grounding Fracture: Unable to store identity profile.');
    onboardingStep.value = 5;
  } finally {
    loading.value = false;
  }
};

const abortOnboarding = () => {
  stopCamera();
  router.push('/');
};

const handleFinalize = () => {
  completeMyWorldSetup();
  clearWorldIdentityState();
  router.push('/myworld');
};

onUnmounted(() => {
  unsubscribeAuth();
  stopCamera();
});
</script>
<style scoped>
.onboarding-view-container {
  position: fixed;
  inset: 0;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.08), transparent 30%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.96), rgba(0, 0, 0, 0.98));
  z-index: 1000;
  overflow-y: auto;
  padding: 1rem;
  -webkit-overflow-scrolling: touch;
}

.onboarding-view-container::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.03),
    rgba(255, 255, 255, 0) 22%,
    rgba(34, 211, 238, 0.04) 100%
  );
  pointer-events: none;
}

.modal-content {
  position: relative;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  scrollbar-width: thin;
  border-radius: 1.4rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.13), transparent 35%),
    linear-gradient(180deg, rgba(14, 16, 24, 0.98), rgba(3, 7, 18, 0.98));
  border-color: rgba(34, 211, 238, 0.42) !important;
  box-shadow:
    0 0 0 1px rgba(34, 211, 238, 0.22),
    0 26px 90px rgba(8, 12, 22, 0.88),
    0 0 32px rgba(34, 211, 238, 0.16);
}

.shadow-info {
  box-shadow: 0 0 30px rgba(0, 229, 255, 0.15);
}

.scan-line {
  position: absolute;
  width: 100%;
  height: 2px;
  background: #00e5ff;
  top: 0;
  animation: scan 3s linear infinite;
  box-shadow: 0 0 15px #00e5ff;
}

@keyframes scan {
  from {
    top: 0;
  }
  to {
    top: 100%;
  }
}

.grayscale {
  filter: grayscale(100%) contrast(120%);
}

.font-mono {
  font-family: 'Space Mono', monospace;
}

.font-black {
  font-weight: 900;
}

.italic {
  font-style: italic;
}

.tiny {
  font-size: 0.65rem;
}

.extra-tiny {
  font-size: 0.5rem;
}

.bg-zinc-950 {
  background-color: #050505;
}

.bg-zinc-900 {
  background-color: #18181b;
}

.onboarding-header {
  position: relative;
  padding: 0.65rem 0.85rem 1rem;
  border-bottom: 1px solid rgba(34, 211, 238, 0.28);
  margin-bottom: 1.25rem;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0));
}

.onboarding-kicker {
  margin-bottom: 0.5rem;
  letter-spacing: 0.3em;
  color: #67e8f9;
  text-transform: uppercase;
  opacity: 0.9;
}

.onboarding-title {
  font-size: clamp(1.6rem, 3vw, 2.25rem);
  line-height: 1.08;
  letter-spacing: 0.1em;
  color: #f8fafc;
  text-shadow: 0 0 22px rgba(34, 211, 238, 0.28);
}

.modal-content h4,
.modal-content label,
.modal-content .font-mono,
.modal-content .btn,
.modal-content .form-control,
.modal-content .form-select {
  letter-spacing: 0.04em;
}

.onboarding-step {
  position: relative;
}

.step-title {
  margin-bottom: 0.8rem;
  font-size: clamp(1.1rem, 2.2vw, 1.5rem);
  letter-spacing: 0.12em;
  color: #f8fafc;
  text-shadow: 0 0 16px rgba(34, 211, 238, 0.25);
}

.accepting-existence-panel {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 1.1rem;
  background: rgba(2, 6, 23, 0.62);
  border: 1px solid rgba(34, 211, 238, 0.22);
}

.accepting-existence-kicker {
  display: inline-flex;
  padding: 0.38rem 0.7rem;
  border-radius: 999px;
  border: 1px solid rgba(125, 211, 252, 0.3);
  background: rgba(16, 185, 129, 0.08);
  color: #a5f3fc;
  font-size: 0.58rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.accepting-existence-title {
  margin: 0.85rem 0 0.7rem;
  font-size: clamp(1.1rem, 2vw, 1.7rem);
  letter-spacing: 0.05em;
  color: #f8fafc;
  line-height: 1.25;
}

.accepting-existence-panel p,
.accepting-existence-panel li,
.accepting-existence-panel ol,
.accepting-existence-panel ul {
  color: #dbeafe;
  line-height: 1.7;
}

.accepting-existence-panel p {
  margin: 0 0 1rem;
}

.accepting-existence-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
}

.accepting-existence-grid article {
  padding: 0.75rem;
  border-radius: 0.9rem;
  background: rgba(15, 23, 42, 0.48);
  border: 1px solid rgba(34, 211, 238, 0.16);
}

.accepting-existence-grid span {
  display: block;
  margin-bottom: 0.55rem;
  color: #7dd3fc;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.accepting-existence-grid ul,
.accepting-existence-grid ol {
  margin: 0;
  padding-left: 1rem;
}

.accepting-existence-quote {
  margin-top: 1rem;
  padding: 0.8rem 0.9rem;
  border-radius: 0.9rem;
  border: 1px solid rgba(34, 211, 238, 0.22);
  background: linear-gradient(135deg, rgba(14, 116, 144, 0.18), rgba(15, 23, 42, 0.45));
  color: #f8fafc;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.step-panel,
.field-group,
.step-frame {
  background: rgba(15, 23, 42, 0.4);
  border: 1px solid rgba(34, 211, 238, 0.22);
  border-radius: 1rem;
}

.step-panel {
  padding: 1rem;
  box-shadow: inset 0 0 25px rgba(34, 211, 238, 0.04);
}

.field-group {
  padding: 0.7rem 0.8rem 0.85rem;
}

.field-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: rgba(148, 163, 184, 0.95);
}

.step-frame {
  padding: 0.65rem;
  overflow: hidden;
}

.action-stack {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.modal-content .btn,
.modal-content .form-control,
.modal-content .form-select,
.modal-content .rounded,
.modal-content .border {
  transition: box-shadow 180ms ease, border-color 180ms ease, transform 180ms ease;
}

.modal-content .btn:hover,
.modal-content .form-control:focus,
.modal-content .form-select:focus {
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.55), 0 0 22px rgba(34, 211, 238, 0.12);
}

.modal-content .form-control,
.modal-content .form-select {
  background: rgba(8, 12, 24, 0.72);
  border-radius: 0.85rem;
  border-width: 1px;
  min-height: 3rem;
  padding-left: 0.9rem;
  padding-right: 0.9rem;
}
</style>
