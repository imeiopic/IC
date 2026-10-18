import { computed, ref, watch, type Ref } from 'vue';
import type { IdealEntity, IdealInstance } from '@/utils/idealAccess';
import { canAccessEntityMenu, insideBox } from '@/utils/idealAccess';

export type EntityAccessState = {
  insideVolume: boolean;
  authenticated: boolean;
  connected: boolean;
  allowed: boolean;
  menuUnlocked: boolean;
};

export function useEntityAccess(
  instance: Ref<IdealInstance | null>,
  entity: Ref<IdealEntity | null>,
) {
  const state = ref<EntityAccessState>({
    insideVolume: false,
    authenticated: false,
    connected: false,
    allowed: false,
    menuUnlocked: false,
  });

  const updateState = () => {
    const currentInstance = instance.value;
    const currentEntity = entity.value;

    if (!currentInstance || !currentEntity) {
      state.value = {
        insideVolume: false,
        authenticated: false,
        connected: false,
        allowed: false,
        menuUnlocked: false,
      };
      return;
    }

    const insideVolume = insideBox(
      currentInstance.position,
      currentEntity.minBound,
      currentEntity.maxBound,
    );

    const authenticated = Boolean(currentInstance.isAuthenticated);
    const connected = Boolean(currentInstance.isConnected);
    const allowed =
      currentEntity.menuEnabled &&
      (
        currentEntity.allowedInstanceIds.length === 0 ||
        currentEntity.allowedInstanceIds.includes(currentInstance.id)
      );

    const menuUnlocked = canAccessEntityMenu(currentInstance, currentEntity);

    state.value = {
      insideVolume,
      authenticated,
      connected,
      allowed,
      menuUnlocked,
    };
  };

  watch([instance, entity], updateState, { immediate: true });

  const menuStatus = computed(() => {
    if (!state.value.menuUnlocked) {
      return 'DENIED';
    }
    return 'UNLOCKED';
  });

  return {
    state,
    menuStatus,
    updateState,
  };
}
