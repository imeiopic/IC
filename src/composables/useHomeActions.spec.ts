import { describe, expect, it } from 'vitest';
import { useHomeActions } from './useHomeActions';

describe('useHomeActions', () => {
  it('returns visible actions for authenticated users and adds admin access', () => {
    const router = {
      getRoutes: () => [{ path: '/peer' }, { path: '/entity-menu' }, { path: '/manifesto' }],
    } as any;

    const userStore = {
      currentUser: { uid: 'abc123' },
      userRole: 'admin',
    } as any;

    const { navActions, primaryActionLabel, resolveHomeDestination } = useHomeActions(router, userStore);

    expect(primaryActionLabel.value).toBe('ENTER_VIRTUAL_REALITY');
    expect(navActions.value.map((action) => action.route)).toEqual(['/peer', '/entity-menu', '/ime']);
    expect(resolveHomeDestination(true)).toBe('/virtual');
  });

  it('returns guest labels and onboarding destination', () => {
    const router = {
      getRoutes: () => [{ path: '/peer' }],
    } as any;

    const userStore = {
      currentUser: null,
      userRole: 'user',
    } as any;

    const { primaryActionLabel, completeSightingLabel, manifestoButtonLabel, resolveHomeDestination } = useHomeActions(router, userStore);

    expect(primaryActionLabel.value).toBe('INITIATE_GROUNDING');
    expect(completeSightingLabel.value).toBe('COMPLETE_SIGHTING');
    expect(manifestoButtonLabel.value).toBe('READ_THE_16-THREAD_MANIFESTO');
    expect(resolveHomeDestination(false)).toBe('/onboarding');
  });
});
