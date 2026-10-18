import { computed } from 'vue';
import { homeActionConfig, homeContentConfig } from '../config/homeViewConfig';

interface HomeRouterLike {
  getRoutes: () => Array<{ path: string }>;
}

interface HomeUserStoreLike {
  currentUser?: { uid?: string } | null;
  userRole?: string;
}

export function useHomeActions(router: HomeRouterLike, userStore: HomeUserStoreLike) {
  const isAuthenticated = computed(() => !!userStore.currentUser);
  const registeredRoutePaths = computed(() => new Set(router.getRoutes().map((route) => route.path)));

  const primaryActionLabel = computed(() => (isAuthenticated.value ? homeContentConfig.labels.primaryAuthenticated : homeContentConfig.labels.primaryGuest));
  const completeSightingLabel = computed(() => homeContentConfig.labels.completeSighting);
  const manifestoButtonLabel = computed(() => homeContentConfig.labels.manifesto);

  const navActions = computed(() => {
    if (!isAuthenticated.value) {
      return [];
    }

    const visibleActions = homeActionConfig.filter((action) => registeredRoutePaths.value.has(action.route));

    if (userStore.userRole === 'admin') {
      return [
        ...visibleActions,
        { label: 'ADMIN_CONTROL', route: '/ime', icon: 'bi-shield-lock' },
      ];
    }

    return visibleActions;
  });

  const resolveHomeDestination = (authenticated: boolean): string => {
    return authenticated ? '/virtual' : '/onboarding';
  };

  return {
    isAuthenticated,
    primaryActionLabel,
    completeSightingLabel,
    manifestoButtonLabel,
    navActions,
    resolveHomeDestination,
  };
}
