<script setup lang="ts">
import GooggleDocViewer from './GooggleDocViewer.vue';

withDefaults(
  defineProps<{
    documentUrl?: string;
    title?: string;
    height?: string;
  }>(),
  {
    documentUrl: '',
    title: 'Document Viewer',
    height: '760px',
  },
);
</script>

<template>
  <GooggleDocViewer v-bind="$attrs" :document-url="documentUrl" :title="title" :height="height" />
</template>
