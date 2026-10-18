import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import type { Router } from 'vue-router';
import { auth } from '@/firebase';
import { ensureImeAuthSession, isImeRoute } from '@/utils/imeAuth';
import { resolveDeviceAccessRedirect } from '@/router/deviceAccess';
import { useAuth } from '@/composables/useAuth';
import { hasActiveMyWorldAccess } from '@/utils/myWorldSession';

/**
 * Route Meta Interface
 * Defines type-safe metadata for routes
 */
type RouteMeta = Record<string, unknown> & Record<PropertyKey, unknown> & {
  requiresAuth?: boolean;
  requiresTrustedDevice?: boolean;
  title?: string;
  description?: string;
  layout?: 'default' | 'auth' | 'full-screen';
};

/**
 * Route Definitions
 * Note: We use lazy-loading (dynamic imports) for all views to enable
 * code splitting and optimal bundle size management. Views are only
 * loaded when their routes are accessed.
 * 
 * Important: Store imports are deferred to navigation guards to prevent
 * initialization race conditions during app startup.
 */
const DOC_URL = 'https://docs.google.com/document/d/e/2PACX-1vSCm6AI3kVQvyn2ih4yglWRVzzM62KR5MkENquyWfzxDSev424hMy0Hb4GUo6TmURFMJFyxDOtlT-oc/pub';
const ALBUM_URL = 'https://docs.google.com/document/d/e/2PACX-1vTr9aqaaWcYxrfQ2aiXuKLJtUbWlajv23yJOGK2j1ZHTVsPYM_7hE5qMO_aZ5KP0RHk1FTuZAaRaPQs/pub';
const BOOKS_URL = 'https://docs.google.com/document/d/e/2PACX-1vQFxWenoSwRVKpmW1AwXN7oYv3hEn1VUoGKn6Ju_YQA2ONDeZ64Q-DOQbNSLLe3rrqrsUlqVd-Wh1DY/pub';
const PLAYLIST_URL = 'https://www.youtube.com/watch?v=iOs9Osz3UFQ&list=PLc-cR482-_52HkWv4cklVMpFPesBhE0Vz';
const MUSIC_URL = 'https://www.youtube.com/watch?v=lGbODnavHbE&list=PLCzlHZ10bCjo';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomePage.vue'),
    meta: {
      title: 'Home',
      description: 'Welcome to Iopic',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/intreface-enter',
    name: 'IntrefaceEnter',
    component: () => import('@/components/IntrefaceEnter.vue'),
    meta: {
      title: 'Interface Entry',
      description: 'Global mesh gateway portal',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/interface-enter',
    redirect: { name: 'IntrefaceEnter' },
    meta: {
      title: 'Interface Entry',
      description: 'Alias for the global mesh gateway portal',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/home-legacy',
    name: 'legacy-home',
    redirect: { name: 'MyWorld' },
    meta: {
      title: 'Legacy Home',
      description: 'Legacy Iopic home screen',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/doc',
    name: 'doc',
    component: {
      name: 'DocRedirect',
      setup() {
        if (typeof window !== 'undefined') {
          window.location.replace(DOC_URL);
        }
        return () => null;
      },
    },
    meta: {
      title: 'Documentation',
      description: 'External documentation',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/album',
    name: 'album',
    component: {
      name: 'AlbumRedirect',
      setup() {
        if (typeof window !== 'undefined') {
          window.location.replace(ALBUM_URL);
        }
        return () => null;
      },
    },
    meta: {
      title: 'Album',
      description: 'External album document',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/books',
    name: 'books',
    component: {
      name: 'BooksRedirect',
      setup() {
        if (typeof window !== 'undefined') {
          window.location.replace(BOOKS_URL);
        }
        return () => null;
      },
    },
    meta: {
      title: 'Books',
      description: 'External books document',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/onboarding',
    name: 'Onboarding',
    component: () => import('@/views/OnboardingView.vue'),
    meta: {
      title: 'Onboarding',
      description: 'User onboarding flow',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/components/Login.vue'),
    meta: {
      title: 'Login',
      description: 'Standard login flow',
      layout: 'auth',
    } as RouteMeta,
  },
  {
    path: '/signup',
    name: 'Signup',
    component: () => import('@/components/Signup.vue'),
    meta: {
      title: 'Sign Up',
      description: 'Create a new account',
      layout: 'auth',
    } as RouteMeta,
  },
  {
    path: '/facelogin',
    name: 'FaceEntry',
    component: () => import('@/components/FaceEntry.vue'),
    meta: {
      title: 'Face Login',
      description: 'Face-based sign-in flow',
      layout: 'auth',
    } as RouteMeta,
  },
  {
    path: '/face-login',
    name: 'FaceEntryAlias',
    redirect: { name: 'FaceEntry' },
    meta: {
      title: 'Face Login',
      description: 'Alias for face-based sign-in flow',
      layout: 'auth',
    } as RouteMeta,
  },
  {
    path: '/playlist',
    name: 'playlist',
    component: {
      name: 'PlaylistRedirect',
      setup() {
        if (typeof window !== 'undefined') {
          window.open(PLAYLIST_URL, '_blank', 'noopener,noreferrer');
          window.history.replaceState({}, '', '/');
        }
        return () => null;
      },
    },
    meta: {
      title: 'Playlist',
      description: 'Opens the requested YouTube playlist',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/music',
    name: 'music',
    component: {
      name: 'MusicRedirect',
      setup() {
        if (typeof window !== 'undefined') {
          window.open(MUSIC_URL, '_blank', 'noopener,noreferrer');
          window.history.replaceState({}, '', '/');
        }
        return () => null;
      },
    },
    meta: {
      title: 'Music',
      description: 'Opens the requested YouTube music playlist',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/device-access',
    name: 'DeviceAccess',
    component: () => import('@/components/DeviceAccessGate.vue'),
    meta: {
      title: 'Device Access',
      description: 'Device approval or revocation gate',
      layout: 'auth',
    } as RouteMeta,
  },
  {
    path: '/entity',
    name: 'Entity',
    component: () => import('@/views/Entity.vue'),
    meta: {
      requiresAuth: true,
      title: 'Entity Dashboard',
      description: 'Entity onboarding and grounding dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/interaction',
    name: 'Interaction',
    redirect: { name: 'Entity' },
    meta: {
      requiresAuth: true,
      title: 'Interaction',
      description: 'Interaction dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/communication',
    name: 'Communication',
    component: () => import('@/components/Communication.vue'),
    meta: {
      title: 'Communication',
      description: 'Peer communication channels',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/commerce',
    name: 'Commerce',
    component: () => import('@/views/Commerce.vue'),
    meta: {
      title: 'Commerce',
      description: 'Commerce and value exchange dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/economy',
    name: 'Economy',
    redirect: { name: 'Commerce' },
    meta: {
      title: 'Economy',
      description: 'Alias for the broader commerce and value exchange dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/banking',
    name: 'Banking',
    component: () => import('@/components/BankLink.vue'),
    meta: {
      title: 'Banking',
      description: 'Bank account linking and settlement',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/iod',
    name: 'IoD',
    component: () => import('@/components/IoD.vue'),
    meta: {
      title: 'IoD Payment Callback',
      description: 'Stripe payment callback route for IoD purchases',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/virtual',
    name: 'Virtual',
    component: () => import('@/views/Gov.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'Virtual Government',
      description: 'Virtual government dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('@/components/About1.vue'),
    meta: {
      title: 'About',
      description: 'About Iopic and the global mesh',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/usermanual',
    name: 'UserManual',
    component: () => import('../../UserManual.vue'),
    meta: {
      title: 'User Manual',
      description: 'Operator manual for the 16-thread mesh, onboarding, and equilibrium',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/myworld',
    name: 'MyWorld',
    component: () => import('@/components/MyWorld.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'My World',
      description: 'Personal mesh dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/mydevices',
    name: 'MyDevices',
    component: () => import('@/components/MyDevices.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'My Devices',
      description: 'Trusted device management for the My World vault',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/connections',
    name: 'MyConnections',
    component: () => import('@/components/MyConnections.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'My Connections',
      description: 'Managed personal and family network connections',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/mycontacts',
    name: 'MyContacts',
    component: () => import('@/components/MyContacts.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'My Contacts',
      description: 'Manage imported and saved personal contacts',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/mycontact/:contactId',
    name: 'ContactDetail',
    component: () => import('@/components/ContactDetail.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'Contact Detail',
      description: 'Edit and update a saved personal contact',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/mygroups',
    name: 'MyGroups',
    component: () => import('@/components/MyGroups.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'My Groups',
      description: 'Invite trusted people to your shared Wi‑Fi group',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/create-group',
    name: 'CreateGroup',
    component: () => import('@/components/CreateGroup.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'Create Group',
      description: 'Create a group and configure grounding payment options',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/manage-groups',
    name: 'ManageGroups',
    component: () => import('@/components/ManageGroups.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'Manage Groups',
      description: 'Manage groups, payment flow, invitations, and logos',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/group/:groupId',
    name: 'GroupDetail',
    component: () => import('@/components/GroupDetail.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'Group Details',
      description: 'Edit and manage an individual group',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/mywifi',
    name: 'MyWifi',
    component: () => import('@/components/MyWifi.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'My Wi‑Fi',
      description: 'View your Wi‑Fi credentials and share the QR code',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/constitution',
    name: 'Constitution',
    component: () => import('@/components/IopicCharter.vue'),
    meta: {
      title: 'Constitution',
      description: 'The Iopic Constitution',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/logic-of-life',
    name: 'LogicOfLife',
    component: () => import('@/components/LogicOfLife.vue'),
    meta: {
      title: 'Logic of Life',
      description: 'The Logic of Life white paper',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/ime',
    name: 'Ime',
    component: () => import('@/components/Ime.vue'),
    meta: {
      title: 'IME Admin',
      description: 'IME sovereign admin gateway',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/ime/login',
    name: 'ImeLogin',
    component: () => import('@/components/Login.vue'),
    meta: {
      title: 'IME Login',
      description: 'Authenticate into the IME portal',
      layout: 'auth',
    } as RouteMeta,
  },
  {
    path: '/ime/admin',
    name: 'ImeAdmin',
    component: () => import('@/components/ime/AdminDashBoard.vue'),
    meta: {
      requiresAuth: true,
      requiresTrustedDevice: true,
      title: 'IME Admin Dashboard',
      description: 'IME admin dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/sysdocs',
    name: 'sysdocs',
    component: () => import('@/views/PdfLibraryView.vue'),
    meta: {
      title: 'System Documents',
      description: 'PDF viewer for documents stored in /public/sysdocs',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/qrc',
    name: 'QRC',
    component: () => import('@/views/QrCodeHandshakeView.vue'),
    meta: {
      title: 'QR Code Handshake',
      description: 'Generate and share a QR handshake for peer onboarding',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/qr-code',
    redirect: { name: 'QRC' },
  },
  {
    path: '/peer-scan',
    name: 'PeerScan',
    component: () => import('@/components/PeerScan.vue'),
    meta: {
      title: 'Peer Scan',
      description: 'Scan another node QR code and establish a peer connection',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/scan-qrc',
    redirect: { name: 'PeerScan' },
  },
  {
    path: '/usb-connect',
    name: 'UsbConnect',
    component: () => import('@/components/UsbConnect.vue'),
    meta: {
      title: 'USB Connect',
      description: 'Connect a trusted device over a USB bridge',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/usb',
    redirect: { name: 'UsbConnect' },
  },
  {
    path: '/handshake',
    name: 'Handshake',
    component: () => import('@/components/PeerScan.vue'),
    meta: {
      title: 'Handshake',
      description: 'QR-based peer handshake bootstrap',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/ideal',
    name: 'IDEAL',
    component: () => import('@/views/IdealHandshakeView.vue'),
    meta: {
      title: 'IDEAL Handshake',
      description: 'Visual IDEAL protocol and peer handshake view',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/ideal-handshake',
    redirect: { name: 'IDEAL' },
  },
  {
    path: '/videos',
    name: 'videos',
    component: () => import('@/components/VideoGallery.vue'),
    meta: {
      title: 'Videos',
      description: 'Iopic video gallery',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/podcast',
    name: 'Podcast',
    component: () => import('@/components/Podcasts.vue'),
    meta: {
      title: 'Podcast',
      description: 'Iopic podcast and media links',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/podcasts',
    name: 'podcasts',
    component: () => import('@/components/Podcasts.vue'),
    meta: {
      title: 'Podcasts',
      description: 'Iopic podcast links',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/slides',
    name: 'slides',
    component: () => import('@/components/Slides.vue'),
    meta: {
      title: 'Slides',
      description: 'Full-screen slideshow experience',
      layout: 'full-screen',
    } as RouteMeta,
  },
  // Catch-all route: must be last
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

/**
 * Router Configuration
 * Production-ready configuration with optimized scroll behavior
 */
const router: Router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Restore scroll position if navigating back in history
    if (savedPosition) {
      return savedPosition;
    }
    // Scroll to top for new navigation
    return { top: 0 };
  },
});

/**
 * THE SOVEREIGN SHIELD (Navigation Guard)
 * 
 * Purpose:
 * - Validates authentication requirements
 * - Handles referral/onboarding flows
 * - Prevents unauthorized access
 * 
 * Note: Store is imported dynamically to prevent initialization race conditions
 */
router.beforeEach(async (to, from, next) => {
  try {
    if (isImeRoute(to)) {
      return next();
    }

    const requiresAuth = to.matched.some((record) => record.meta?.requiresAuth);
    if (!requiresAuth) {
      return next();
    }

    if (to.path === '/myworld' && !hasActiveMyWorldAccess()) {
      return next({ name: 'home' });
    }

    const { ensureAuthInitialized, currentDeviceAccess } = useAuth();
    const user = await ensureAuthInitialized();

    const routeLabel = to.name ? String(to.name) : to.path;
    const isPublicOnboardingRoute = routeLabel === 'Onboarding' || routeLabel === 'onboarding' || to.path === '/onboarding';
    const isEntityRoute = to.path === '/entity';

    if (!user && !isPublicOnboardingRoute && !isEntityRoute) {
      console.warn(`[Router] Unauthorized access to route: ${routeLabel}. Redirecting to home.`);
      return next({ name: 'home' });
    }

    const requiresTrustedDevice = to.matched.some((record) => record.meta?.requiresTrustedDevice);
    if (requiresTrustedDevice) {
      const redirect = resolveDeviceAccessRedirect(to.path, currentDeviceAccess.value?.status, Boolean(user));
      if (redirect) {
        return next(redirect);
      }
    }

    // Guard: Handle referral program flow
    if (to.query.ref) {
      const referrerId = String(to.query.ref);
      sessionStorage.setItem('referrer_instance_id', referrerId);

      // Auto-redirect authenticated users to onboarding if they have referral
      if (user && to.name !== 'Onboarding') {
        console.info(`[Router] User with referral redirected to onboarding. Referrer: ${referrerId}`);
        return next({ name: 'Onboarding' });
      }
    }

    next();
  } catch (error) {
    console.error('[Router] Navigation guard error:', error);
    // Fail-safe: allow navigation on error to prevent app lockout
    next();
  }
});

/**
 * After Navigation Hook
 * Purpose: Analytics, tracking, and post-navigation cleanup
 */
router.afterEach((to) => {
  try {
    const title = to.meta?.title as string | undefined;
    document.title = title ? `${title} - Iopic - Global Mesh` : 'Iopic - Global Mesh';

    // Log navigation for analytics/debugging in development
    if (import.meta.env.DEV) {
      const routeLabel = to.name ? String(to.name) : to.path;
      console.debug(`[Router] Navigated to: ${routeLabel}`);
    }
  } catch (error) {
    console.error('[Router] After navigation hook error:', error);
  }
});

/**
 * Navigation Error Handler
 * Purpose: Handle component import failures and navigation errors gracefully
 */
router.onError((error) => {
  console.error('[Router] Navigation error:', error);

  if (typeof window !== 'undefined') {
    const message = error instanceof Error ? error.message : String(error ?? '');
    const shouldReload = /Unexpected token '<'|Failed to fetch dynamically imported module|Loading chunk|Cannot find module/i.test(message);

    if (shouldReload) {
      const alreadyReloaded = window.sessionStorage.getItem('iopic-router-reload');
      if (!alreadyReloaded) {
        window.sessionStorage.setItem('iopic-router-reload', '1');
        window.location.reload();
      }
    }
  }

  // In production, you might want to report to an error tracking service
  // e.g., Sentry.captureException(error)
});

export default router;
export type { RouteMeta };