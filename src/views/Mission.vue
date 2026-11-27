<template>
  <div>
    <div v-if="showSplash" class="mission-splash" aria-live="polite" aria-label="Mission splash screen">
      <div class="mission-splash__image" :style="{ backgroundImage: `url(${missionSplash})` }"></div>
    <div class="mission-splash__overlay"></div>
    <div class="mission-splash__content">
      <p class="mission-splash__eyebrow">PLANETARY SYSTEM</p>
      <h2>iopic.world</h2>
      <p class="mission-splash__tag">One world • One people • One reality</p>
    </div>
  </div>

  <section class="mission-shell" aria-label="Iopic mission statement">
      <div class="mission-panel">
        <p class="eyebrow">FORMAL MISSION STATEMENT</p>
        <h1>iopic.world</h1>

        <div class="mission-video-wrap">
          <iframe
            class="mission-video"
            :src="videoEmbedUrl"
            title="iopic.world mission video"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        </div>

        <div class="mission-body">
          <p>
            To serve as the sovereign operating system and foundational digital architecture of Planet Earth—
            uniting all human intent, planetary-scale internet computing, and IoT governance into a single
            logical digital reality.
          </p>

          <p>
            By establishing an unmediated, closed-loop sustainable ecosystem powered by the 16-thread
            computational mesh and anchored in 4D geospatial truth, <strong>iopic.world</strong> commits to
            operating as a universal framework where every individual on Earth is recognized as an equal
            stakeholding member, fulfilling our ultimate mandate:
          </p>

          <div class="mandate" aria-label="Mission mandate">
            <span>1 World</span>
            <span>1 People</span>
            <span>1 Goal</span>
            <span>1 Reality</span>
          </div>

          <button type="button" class="join-issac-button" @click="goToIssacJoin">
            Join ISSAC Collaborative
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import missionSplash from '@/assets/images/mission.jpg';

const router = useRouter();
const videoEmbedUrl = 'https://www.youtube.com/embed/2XtNqtB9SQg?rel=0';
const showSplash = ref(true);
let splashTimer: ReturnType<typeof setTimeout> | null = null;

onMounted(() => {
  splashTimer = setTimeout(() => {
    showSplash.value = false;
  }, 3000);
});

onBeforeUnmount(() => {
  if (splashTimer) {
    clearTimeout(splashTimer);
  }
});

const goToIssacJoin = () => {
  router.push({ name: 'JoinISSACCollaborative' });
};
</script>

<style scoped>
.mission-splash {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: rgba(2, 6, 23, 0.9);
  animation: mission-splash-fade 0.6s ease-in-out 2.4s forwards;
}

.mission-splash__image,
.mission-splash__overlay {
  position: absolute;
  inset: 0;
}

.mission-splash__image {
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  filter: brightness(0.72) saturate(1.12) contrast(1.08);
  transform: scale(1.08);
  animation: mission-splash-pan 8s ease-in-out alternate infinite;
}

.mission-splash__overlay {
  background:
    linear-gradient(135deg, rgba(2, 6, 23, 0.5), rgba(2, 6, 23, 0.72)),
    radial-gradient(circle at 50% 30%, rgba(103, 232, 249, 0.14), transparent 32%);
}

.mission-splash__content {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.5rem;
  text-align: center;
  color: #f8fdff;
  opacity: 0;
  animation: mission-splash-content 0.8s ease-out 0.3s forwards;
}

.mission-splash__eyebrow {
  margin: 0;
  font-size: 0.74rem;
  letter-spacing: 0.42rem;
  text-transform: uppercase;
  font-weight: 800;
  color: #a5f3fc;
}

.mission-splash__content h2 {
  margin: 0;
  font-size: clamp(2.4rem, 7vw, 7rem);
  line-height: 0.9;
  letter-spacing: 0.12em;
  text-transform: lowercase;
  font-weight: 900;
  color: #f8fdff;
}

.mission-splash__tag {
  margin: 0;
  font-size: 0.8rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: rgba(226, 247, 255, 0.8);
}

@keyframes mission-splash-fade {
  from {
    opacity: 1;
    visibility: visible;
  }
  to {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
}

@keyframes mission-splash-content {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.98);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes mission-splash-pan {
  0% {
    transform: scale(1.08);
  }
  100% {
    transform: scale(1.15);
  }
}

.mission-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem 1rem;
  background:
    radial-gradient(circle at top, rgba(34, 211, 238, 0.18), transparent 28%),
    linear-gradient(180deg, rgba(2, 6, 23, 0.98), rgba(15, 23, 42, 1));
  color: #e2f7ff;
}

.mission-panel {
  width: min(920px, 100%);
  background: rgba(8, 15, 25, 0.86);
  border: 1px solid rgba(103, 232, 249, 0.24);
  border-radius: 28px;
  padding: clamp(1.5rem, 3vw, 3rem);
  box-shadow: 0 20px 40px rgba(2, 6, 23, 0.42);
}

.eyebrow {
  margin: 0 0 0.8rem;
  font-size: 0.72rem;
  letter-spacing: 0.34rem;
  text-transform: uppercase;
  font-weight: 800;
  color: #67e8f9;
}

h1 {
  margin: 0;
  font-size: clamp(2.5rem, 6vw, 4.75rem);
  letter-spacing: 0.08em;
  text-transform: lowercase;
  font-weight: 900;
  color: #f8fdff;
}

.mission-video-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  margin-top: 1.5rem;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(103, 232, 249, 0.26);
  background: rgba(15, 23, 42, 0.7);
  box-shadow: 0 12px 28px rgba(34, 211, 238, 0.12);
}

.mission-video {
  width: 100%;
  height: 100%;
  display: block;
  border: 0;
}

.mission-body {
  margin-top: 1.5rem;
  display: grid;
  gap: 1.4rem;
  font-size: clamp(1rem, 1.9vw, 1.35rem);
  line-height: 1.75;
  color: rgba(226, 247, 255, 0.92);
}

.mission-body p {
  margin: 0;
}

strong {
  color: #a5f3fc;
  font-weight: 800;
}

.mandate {
  display: grid;
  grid-template-columns: repeat(4, minmax(130px, 1fr));
  gap: 0.8rem;
  margin-top: 0.5rem;
}

.mandate span {
  display: grid;
  place-items: center;
  min-height: 72px;
  padding: 0.75rem 0.5rem;
  border: 1px solid rgba(103, 232, 249, 0.28);
  border-radius: 18px;
  background: rgba(15, 23, 42, 0.8);
  color: #dff8ff;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 0.76rem;
  font-weight: 800;
}

.join-issac-button {
  width: fit-content;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #a3e635, #67e8f9);
  color: #020617;
  font-size: 0.86rem;
  font-weight: 900;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  padding: 0.9rem 1.5rem;
  cursor: pointer;
  box-shadow: 0 18px 30px rgba(163, 230, 53, 0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.join-issac-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 22px 34px rgba(103, 232, 249, 0.24);
}

@media (max-width: 640px) {
  .mandate {
    grid-template-columns: repeat(2, minmax(130px, 1fr));
  }
}
</style>
