<template>
  <div v-if="open" class="intro-video-overlay" @click.self="close">
    <div class="intro-video-panel">
      <button type="button" class="close-intro-video" aria-label="Close intro video" @click="close">
        ×
      </button>
      <iframe
        class="intro-video"
        :src="introVideoEmbedUrl"
        title="IOPIC intro video"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (event: 'close'): void;
}>();

const introVideoEmbedUrl = 'https://docs.google.com/presentation/d/e/2PACX-1vSQIW3-ug19SCPSQHLoAiAETvWWYkqUgg1ZmksTzlX-D8cvcccS8xQicYUb5V7lhE6pjlKR0AyahHaE/embed?start=true&loop=false&delayms=3000';

const close = () => {
  emit('close');
};
</script>

<style scoped>
.intro-video-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: rgba(2, 6, 23, 0.86);
}

.intro-video-panel {
  position: relative;
  width: min(1100px, 92vw);
  height: min(72vh, 620px);
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(15, 23, 42, 0.95);
  box-shadow: 0 30px 80px rgba(15, 23, 42, 0.65);
}

.close-intro-video {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 2;
  width: 2.5rem;
  height: 2.5rem;
  border: 0;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.8);
  color: white;
  font-size: 1.8rem;
  line-height: 1;
  cursor: pointer;
}

.intro-video {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}
</style>
