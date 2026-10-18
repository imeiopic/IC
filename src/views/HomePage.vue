<template>
  <div class="home-container">
    <AppNavbar :user="null" :role="null" :shieldActive="false" />

    <CContainer fluid class="home-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative">
      <div class="full-page-background position-absolute inset-0"></div>
      <div class="ambient-glow position-absolute inset-0"></div>

      <main class="entry-screen" aria-label="Start face join flow">
        <button
          class="feature-card intro-card"
          type="button"
          aria-label="Play the 16-thread reality intro video"
          @click="playIntroVideo"
        >
          <img :src="ioImage" alt="THE 16-THREAD REALITY" />
          <span class="button-title">THE 16-THREAD REALITY</span>
        </button>

        <button
          class="feature-card face-join-card"
          type="button"
          aria-label="Start face join"
          @click="goToOnboarding"
        >
          <img :src="faceJoinImage" alt="Join" />
          <span class="button-title">Join the Mesh</span>
        </button>

        <button
          class="feature-card face-login-card"
          type="button"
          aria-label="Face login"
          @click="goToFaceLogin"
        >
          <img :src="faceLoginImage" alt="Face login" />
          <span class="button-title">Face Login</span>
        </button>
      </main>

      <div v-if="isIntroVideoOpen" class="intro-video-overlay" @click.self="closeIntroVideo">
        <div class="intro-video-panel">
          <button type="button" class="close-intro-video" aria-label="Close intro video" @click="closeIntroVideo">
            ×
          </button>
          <video
            class="intro-video"
            autoplay
            playsinline
            controls
            :src="introVideoSrc"
            @ended="closeIntroVideo"
          ></video>
        </div>
      </div>
    </CContainer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import ioImage from '@/assets/images/io.jpg';
import faceJoinImage from '@/assets/images/facejoin.png';
import faceLoginImage from '@/assets/images/facelogin.png';

const router = useRouter();
const isIntroVideoOpen = ref(false);
const introVideoSrc = '/videos/iopicworld.mp4';

const playIntroVideo = () => {
  isIntroVideoOpen.value = true;
};

const closeIntroVideo = () => {
  isIntroVideoOpen.value = false;
};

const goToOnboarding = () => {
  router.push({ name: 'Onboarding' });
};

const goToFaceLogin = () => {
  router.push({ name: 'FaceEntry' });
};
</script>

<style scoped>
.home-container {
  min-height: 100vh;
}

.full-page-background {
  background-image: url('/images/homebackground.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  inset: 0;
  z-index: 0;
  filter: saturate(1.15) contrast(1.06);
}

.ambient-glow {
  z-index: 0;
  background:
    radial-gradient(circle at center, rgba(56, 189, 248, 0.22), transparent 38%),
    linear-gradient(rgba(15, 23, 42, 0.12), rgba(15, 23, 42, 0.08)),
    repeating-linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.02),
      rgba(255, 255, 255, 0.02) 1px,
      transparent 1px,
      transparent 4px
    );
}

.home-substrate {
  min-height: 100vh;
  min-height: 100dvh;
  position: relative;
  overflow: hidden;
  padding-top: 0.5rem;
}

.entry-screen {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  width: min(100%, 620px);
  gap: 1.35rem;
  padding: 3rem 1.25rem 4rem;
}

.feature-card {
  width: min(100%, 360px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.82), rgba(15, 23, 42, 0.58));
  border: 1px solid rgba(125, 211, 252, 0.24);
  border-radius: 26px;
  padding: 1rem;
  cursor: pointer;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.3), inset 0 0 0 1px rgba(255, 255, 255, 0.03);
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
  position: relative;
  overflow: hidden;
}

.feature-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 0%, rgba(125, 211, 252, 0.12) 40%, transparent 100%);
  transform: translateX(-100%);
  transition: transform 0.7s ease;
}

.feature-card:hover::before,
.feature-card:focus-visible::before {
  transform: translateX(100%);
}

.feature-card:hover,
.feature-card:focus-visible {
  transform: translateY(-4px);
  border-color: rgba(125, 211, 252, 0.5);
  box-shadow: 0 30px 70px rgba(14, 116, 144, 0.28), inset 0 0 0 1px rgba(255, 255, 255, 0.05);
  outline: none;
}

.feature-card img {
  display: block;
  width: 100%;
  height: 190px;
  object-fit: cover;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.button-title {
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  text-align: center;
  color: #f8fafc;
  text-shadow: 0 0 14px rgba(125, 211, 252, 0.28);
}

.intro-video-overlay {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(2, 6, 23, 0.85);
}

.intro-video-panel {
  position: relative;
  width: min(100%, 960px);
  border-radius: 18px;
  overflow: hidden;
  background: #020617;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 26px 48px rgba(15, 23, 42, 0.5);
}

.close-intro-video {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 1;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(15, 23, 42, 0.72);
  color: white;
  font-size: 1.75rem;
  line-height: 1;
  cursor: pointer;
}

.intro-video {
  display: block;
  width: 100%;
  max-height: 78vh;
  background: #000;
}

.sign-in-link:focus-visible,
.feature-card:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 6px;
}
</style>


