<template>
  <Transition name="viewer-fade">
    <div v-if="show" class="youtube-viewer" @click.self="close">
      <div class="youtube-viewer__backdrop" aria-hidden="true"></div>

      <div
        ref="panelRef"
        class="youtube-viewer__panel"
        :class="{ 'youtube-viewer__panel--full': isFullPage }"
        :style="panelStyle"
      >
        <div class="youtube-viewer__toolbar" @pointerdown="startDrag" @pointerup="stopDrag">
          <div class="youtube-viewer__title-group">
            <span class="youtube-viewer__status-dot" aria-hidden="true"></span>
            <span>{{ viewerTitle }}</span>
          </div>

          <div class="youtube-viewer__controls">
            <button type="button" class="youtube-viewer__control" @click.stop="toggleFullPage">
              {{ isFullPage ? 'Restore' : 'Full Page' }}
            </button>
            <button type="button" class="youtube-viewer__control" @click.stop="close">Close</button>
          </div>
        </div>

        <div class="youtube-viewer__frame-wrap">
          <iframe
            class="youtube-viewer__frame"
            :src="embedUrl"
            :title="viewerTitle"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
          ></iframe>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    show: boolean;
    videoUrl?: string;
    title?: string;
  }>(),
  {
    videoUrl: 'https://youtu.be/gmVdnK9kyPw',
    title: 'IOPIC introduction',
  },
);

const emit = defineEmits<{ (event: 'close'): void }>();
const panelRef = ref<HTMLElement | null>(null);
const isFullPage = ref(false);
const isDragging = ref(false);
const dragOffset = ref({ x: 0, y: 0 });
const panelPosition = ref({ x: 0, y: 0 });

const embedUrl = computed(() => {
  const match = /(?:youtu\.be\/|youtube\.com(?:\/embed\/|\/watch\?v=))([A-Za-z0-9_-]{11})/.exec(props.videoUrl || '');
  const videoId = match?.[1] || 'gmVdnK9kyPw';
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
});

const viewerTitle = computed(() => props.title || 'IOPIC introduction');

const panelStyle = computed(() => {
  if (isFullPage.value) {
    return {
      left: '0px',
      top: '0px',
      width: '100vw',
      height: '100vh',
      transform: 'none',
    };
  }

  return {
    left: `${panelPosition.value.x}px`,
    top: `${panelPosition.value.y}px`,
    width: 'min(1200px, 82vw)',
    height: 'min(720px, 78vh)',
    transform: 'none',
  };
});

const close = () => {
  emit('close');
};

const toggleFullPage = () => {
  isFullPage.value = !isFullPage.value;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const updateDefaultPosition = () => {
  if (typeof window === 'undefined') {
    panelPosition.value = { x: 80, y: 80 };
    return;
  }

  const width = Math.min(window.innerWidth * 0.82, 1200);
  const height = Math.min(window.innerHeight * 0.78, 720);
  panelPosition.value = {
    x: Math.max(40, (window.innerWidth - width) / 2),
    y: Math.max(40, (window.innerHeight - height) / 2),
  };
};

const startDrag = (event: PointerEvent) => {
  if (isFullPage.value || !panelRef.value) {
    return;
  }

  isDragging.value = true;
  dragOffset.value = {
    x: event.clientX - panelRef.value.getBoundingClientRect().left,
    y: event.clientY - panelRef.value.getBoundingClientRect().top,
  };

  panelRef.value.setPointerCapture(event.pointerId);
};

const stopDrag = (event?: PointerEvent) => {
  if (event) {
    panelRef.value?.releasePointerCapture(event.pointerId);
  }
  isDragging.value = false;
};

const handleDragMove = (event: PointerEvent) => {
  if (!isDragging.value || isFullPage.value || !panelRef.value) {
    return;
  }

  const maxX = Math.max(24, window.innerWidth - panelRef.value.offsetWidth - 24);
  const maxY = Math.max(24, window.innerHeight - panelRef.value.offsetHeight - 24);

  panelPosition.value = {
    x: clamp(event.clientX - dragOffset.value.x, 24, maxX),
    y: clamp(event.clientY - dragOffset.value.y, 24, maxY),
  };
};

watch(
  () => props.show,
  (visible) => {
    if (visible) {
      isFullPage.value = false;
      updateDefaultPosition();
    }
  },
  { immediate: true },
);

if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', handleDragMove);
  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('resize', updateDefaultPosition);
}

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', handleDragMove);
    window.removeEventListener('pointerup', stopDrag);
    window.removeEventListener('resize', updateDefaultPosition);
  }
});
</script>

<style scoped>
.youtube-viewer {
  position: fixed;
  inset: 0;
  z-index: 20000;
  display: grid;
  place-items: center;
}

.youtube-viewer__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(2, 6, 23, 0.82);
  backdrop-filter: blur(10px);
}

.youtube-viewer__panel {
  position: absolute;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 22px;
  border: 1px solid rgba(148, 163, 184, 0.45);
  background: rgba(2, 6, 23, 0.94);
  box-shadow: 0 30px 90px rgba(15, 23, 42, 0.75);
  z-index: 1;
  transition: width 0.25s ease, height 0.25s ease, left 0.2s ease, top 0.2s ease;
}

.youtube-viewer__panel--full {
  border-radius: 0;
  width: 100vw;
  height: 100vh;
  left: 0;
  top: 0;
}

.youtube-viewer__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0.85rem 1rem;
  background: rgba(15, 23, 42, 0.85);
  border-bottom: 1px solid rgba(148, 163, 184, 0.25);
  cursor: grab;
  user-select: none;
}

.youtube-viewer__toolbar:active {
  cursor: grabbing;
}

.youtube-viewer__title-group {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  color: #e2f7ff;
  font-size: 0.76rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
}

.youtube-viewer__status-dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: #36d399;
  box-shadow: 0 0 12px rgba(54, 211, 153, 0.85);
}

.youtube-viewer__controls {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.youtube-viewer__control {
  border: 1px solid rgba(125, 211, 252, 0.5);
  background: rgba(15, 23, 42, 0.7);
  color: #e2f7ff;
  border-radius: 999px;
  padding: 0.42rem 0.9rem;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.youtube-viewer__control:hover,
.youtube-viewer__control:focus-visible {
  background: rgba(125, 211, 252, 0.12);
  border-color: rgba(125, 211, 252, 0.9);
  transform: translateY(-1px);
}

.youtube-viewer__frame-wrap {
  position: relative;
  flex: 1;
  background: black;
}

.youtube-viewer__frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #000;
}

.viewer-fade-enter-active,
.viewer-fade-leave-active {
  transition: opacity 0.24s ease;
}

.viewer-fade-enter-from,
.viewer-fade-leave-to {
  opacity: 0;
}

.viewer-fade-enter-active .youtube-viewer__panel,
.viewer-fade-leave-active .youtube-viewer__panel {
  transition: transform 0.24s ease;
}

.viewer-fade-enter-from .youtube-viewer__panel,
.viewer-fade-leave-to .youtube-viewer__panel {
  transform: scale(0.96) translateY(10px);
}
</style>
