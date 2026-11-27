<template>
  <YouTubeViewer :show="show" :video-url="videoUrl" :title="title" @close="handleClose" />
</template>

<script setup lang="ts">
import YouTubeViewer from './YouTubeViewer.vue';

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

const handleClose = () => {
  emit('close');
};
</script>
