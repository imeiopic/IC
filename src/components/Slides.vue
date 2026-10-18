<template>
  <div class="slideshow-shell">
    <div class="slideshow-container">
      <img
        v-for="(src, index) in slides"
        :key="src"
        class="slide"
        :src="src"
        :alt="`Slide ${index + 1}`"
        :style="{
          display: index === currentIndex ? 'block' : 'none',
          objectFit: 'contain',
          objectPosition: 'center'
        }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const slides = [
  '/images/iopicworld.jpg',
  '/images/together.jpg',
  '/images/constructing.jpg',
  '/images/image1.png',
  '/images/image2.png',
  '/images/image3.png',
  '/images/tockenomics.jpg',
  '/images/noisestop.png',
  '/images/reslogistic.jpg',
  '/images/need&greed.jpg',
  '/images/image6.gif',
  '/images/image7.png',
  '/images/image8.png',
  '/images/image9.png',
  '/images/image10.png',
  '/images/image11.png',
  '/images/image12.png'
];

const currentIndex = ref(0);
let slideTimer: number | null = null;

const advanceSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % slides.length;
};

onMounted(() => {
  slideTimer = window.setInterval(advanceSlide, 4000);
});

onUnmounted(() => {
  if (slideTimer !== null) {
    window.clearInterval(slideTimer);
  }
});
</script>

<style scoped>
.slideshow-shell {
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.slideshow-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: #000;
}

.slide {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  display: none;
  background: #000;
  animation: fade 1.5s ease-in-out;
  padding: 0;
}

@keyframes fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>