import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import type { Router } from 'vue-router';

/**
 * Route Meta Interface
 * Defines type-safe metadata for routes
 */
type RouteMeta = Record<string, unknown> & Record<PropertyKey, unknown> & {
  requiresAuth?: boolean;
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
const PLAYLIST_URL = 'https://www.youtube.com/playlist?list=PLc-cR482-_52HkWv4cklVMpFPesBhE0Vz';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomePage.vue'),
    meta: {
      title: 'Home',
      description: 'Welcome to Iopic',
      layout: 'default',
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
    path: '/virtual',
    name: 'Virtual',
    component: () => import('@/views/Gov.vue'),
    meta: {
      requiresAuth: true,
      title: 'Virtual Government',
      description: 'Virtual government dashboard',
      layout: 'default',
    } as RouteMeta,
  },
  {
    path: '/ime',
    name: 'Ime',
    component: () => import('@/components/Ime.vue'),
    meta: {
      requiresAuth: true,
      title: 'IME Admin',
      description: 'IME sovereign admin gateway',
      layout: 'full-screen',
    } as RouteMeta,
  },
  {
    path: '/ime/admin',
    name: 'ImeAdmin',
    component: () => import('@/components/ime/AdminDashBoard.vue'),
    meta: {
      requiresAuth: true,
      title: 'IME Admin Dashboard',
      description: 'IME admin dashboard',
      layout: 'default',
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
    // Dynamic import to prevent race conditions during app initialization
    const { useAuthStore } = await import('@/stores/authStore');
    const authStore = useAuthStore();

    // Ensure auth state is properly initialized
    const user = await authStore.ensureAuthInitialized();
    const requiresAuth = to.matched.some((record) => record.meta?.requiresAuth);

    // Guard: Redirect unauthenticated users from protected routes
    if (requiresAuth && !user) {
      const routeLabel = to.name ? String(to.name) : to.path;
      console.warn(`[Router] Unauthorized access to route: ${routeLabel}. Redirecting to home.`);
      return next({ name: 'home' });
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
    // Update document title based on route meta
    const title = to.meta?.title as string | undefined;
    if (title) {
      document.title = `${title} - Application`;
    }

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
  // In production, you might want to report to an error tracking service
  // e.g., Sentry.captureException(error)
});

export default router;
export type { RouteMeta };