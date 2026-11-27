import { createApp, markRaw } from 'vue';
import { createPinia } from 'pinia';
import * as Sentry from '@sentry/vue';
import App from './App.vue';
import { SPICE } from './SPICE';
import { ensureGoogleMapsLoaded } from './utils/googleMaps';
import { installChromeRuntimeErrorGuard, isSuppressedBrowserRuntimeError } from './utils/browserRuntimeGuard';

// Global Styles
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const pinia = createPinia();
const app = createApp(App);

/**
 * Bootstrap sequence for the VRE_NETWORK Substrate
 */
async function bootstrap(): Promise<void> {
  // 1. Activate Security Shield
  SPICE.activateGlobalShield();
  installChromeRuntimeErrorGuard();

  // 2. Setup Pinia & Auth before mounting
  app.use(pinia);
  
  const router = (await import('@/router')).default;
  const { useAuthStore } = await import('@/stores/authStore');
  
  // Attach router to Pinia for store-level navigation
  pinia.use(({ store }) => {
    store.router = markRaw(router);
  });
  
  const authStore = useAuthStore();
  await authStore.ensureAuthInitialized();
  app.use(router);

  // 3. Early Mount: Allows the UI to be responsive while heavy assets load in background
  app.mount('#app');

  // 4. Initialize Non-Critical/Heavy Services (Async)
  initializeInfrastructure();
}

/**
 * Secondary boot phase for Map engines and Monitoring
 */
async function initializeInfrastructure() {
  try {
    // Sentry Setup
    if (import.meta.env.VITE_SENTRY_DSN) {
      Sentry.init({
        app,
        dsn: import.meta.env.VITE_SENTRY_DSN,
        integrations: [
          Sentry.browserTracingIntegration(),
          Sentry.replayIntegration(),
        ],
        tracesSampleRate: 0.1,
      });
    }

    // Google Maps Engine Load
    await ensureGoogleMapsLoaded(['places', 'geometry']);

    console.log('[SUBSTRATE] Infrastructure Engines Online.');
  } catch (err) {
    console.warn('[SUBSTRATE] Infrastructure degraded:', err);
  }
}

// Global Error Boundary
app.config.errorHandler = (err, _instance, info) => {
  if (isSuppressedBrowserRuntimeError(err)) {
    return;
  }

  Sentry.captureException(err);
  console.error('[Production Error Capture]:', err, info);
};

bootstrap().catch(err => {
  if (isSuppressedBrowserRuntimeError(err)) {
    console.warn('[BOOTSTRAP] Suppressed browser runtime interruption during startup.');
    return;
  }
  console.error('FATAL_BOOTSTRAP_FAILURE:', err);
  document.body.innerHTML = '<h1>System Offline: Critical Initialization Failure</h1>';
});