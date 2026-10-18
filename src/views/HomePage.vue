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
          <div class="video-icon-wrap" aria-hidden="true">
            <svg class="feature-icon intro-icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3.7v8.6l7-4.3-7-4.3Z" fill="currentColor" stroke="none"/>
            </svg>
          </div>
          <img :src="ioImage" alt="THE 16-THREAD REALITY" />
          <span class="button-title">THE 16-THREAD REALITY</span>
        </button>

        <button
          class="feature-card face-join-card"
          type="button"
          aria-label="Start face join"
          @click="goToOnboarding"
        >
          <div class="video-icon-wrap join-icon" aria-hidden="true">
            <svg class="feature-icon" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="4" cy="8" r="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/>
              <circle cx="12" cy="5" r="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/>
              <circle cx="12" cy="11" r="1.5" fill="none" stroke="currentColor" stroke-width="1.2"/>
              <path d="M5.4 8h4.6M6.2 7.1l4.3-1.6M6.2 8.9l4.3 1.7" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
            </svg>
          </div>
          <img :src="faceJoinImage" alt="Join" />
          <span class="button-title">Join the Mesh</span>
        </button>

        <button
          class="feature-card face-login-card"
          type="button"
          aria-label="Face login"
          @click="goToFaceLogin"
        >
          <div class="video-icon-wrap login-icon" aria-hidden="true">
            <svg class="feature-icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2.5 8c1.6-2.6 3.5-4 6.5-4s4.9 1.4 6.5 4c-1.6 2.6-3.5 4-6.5 4s-4.9-1.4-6.5-4Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="8" cy="8" r="2.2" fill="none" stroke="currentColor" stroke-width="1.2"/>
            </svg>
          </div>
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
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import { getDownloadURL, ref as storageRef } from 'firebase/storage';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import { storage } from '@/firebase';
import { getFirebaseStorageUrl } from '@/lib/storageMedia';
import ioImage from '@/assets/images/io.png';
import faceJoinImage from '@/assets/images/facejoin.png';
import faceLoginImage from '@/assets/images/facelogin.png';

const router = useRouter();
const isIntroVideoOpen = ref(false);
const introVideoSrc = ref(getFirebaseStorageUrl('videos/iopicworld.mp4'));

const resolveIntroVideoSrc = async () => {
  try {
    introVideoSrc.value = await getDownloadURL(storageRef(storage, 'videos/iopicworld.mp4'));
  } catch (error) {
    console.warn('[HomePage] Falling back to the direct Firebase Storage URL.', error);
    introVideoSrc.value = getFirebaseStorageUrl('videos/iopicworld.mp4');
  }
};

onMounted(() => {
  resolveIntroVideoSrc();
});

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
  background-image:
    linear-gradient(rgba(2, 6, 23, 0.46), rgba(2, 6, 23, 0.7)),
    url('/images/entermesh.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  inset: 0;
  z-index: 0;
  filter: saturate(1.25) contrast(1.12) brightness(0.82);
}

.ambient-glow {
  z-index: 0;
  background:
    radial-gradient(circle at center, rgba(56, 189, 248, 0.26), transparent 38%),
    radial-gradient(circle at 30% 10%, rgba(34, 211, 238, 0.18), transparent 26%),
    linear-gradient(rgba(15, 23, 42, 0.18), rgba(15, 23, 42, 0.08)),
    repeating-linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.025),
      rgba(255, 255, 255, 0.025) 1px,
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
  width: min(100%, 520px);
  gap: 1.1rem;
  padding: 2.5rem 1rem 3rem;
}

.feature-card {
  width: min(100%, 300px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.58));
  border: 1px solid rgba(125, 211, 252, 0.26);
  border-radius: 24px;
  padding: 0.8rem;
  cursor: pointer;
  box-shadow:
    0 20px 40px rgba(15, 23, 42, 0.42),
    inset 0 0 0 1px rgba(255, 255, 255, 0.03),
    0 0 0 1px rgba(56, 189, 248, 0.08);
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(4px);
}

.feature-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 0%, rgba(125, 211, 252, 0.12) 42%, transparent 100%);
  transform: translateX(-110%);
  transition: transform 0.75s ease;
}

.feature-card:hover::before,
.feature-card:focus-visible::before {
  transform: translateX(110%);
}

.feature-card:hover,
.feature-card:focus-visible {
  transform: translateY(-4px);
  border-color: rgba(125, 211, 252, 0.58);
  box-shadow:
    0 32px 72px rgba(14, 116, 144, 0.28),
    0 0 24px rgba(34, 211, 238, 0.12),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
  outline: none;
}

.feature-card img {
  display: block;
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.video-icon-wrap {
  position: absolute;
  top: 0.72rem;
  right: 0.72rem;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.05rem;
  height: 2.05rem;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(15, 118, 110, 0.52));
  border: 1px solid rgba(125, 211, 252, 0.56);
  box-shadow:
    inset 0 0 0 1px rgba(125, 211, 252, 0.38),
    0 0 16px rgba(34, 211, 238, 0.2);
}

.join-icon {
  border-color: rgba(56, 189, 248, 0.7);
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(14, 116, 144, 0.46));
}

.login-icon {
  border-color: rgba(34, 211, 238, 0.8);
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(8, 47, 73, 0.52));
}

.feature-icon {
  width: 0.9rem;
  height: 0.9rem;
  color: #e0f2fe;
  display: block;
  filter: drop-shadow(0 0 8px rgba(125, 211, 252, 0.7));
}

.intro-icon {
  transform: translateX(1px);
}

.join-icon,
.login-icon {
  background: rgba(2, 6, 23, 0.82);
}

.button-title {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  font-size: clamp(0.7rem, 1.7vw, 0.82rem);
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-align: center;
  color: #f8fafc;
  text-shadow: 0 0 14px rgba(125, 211, 252, 0.28);
  padding-top: 0.1rem;
}

@media (max-width: 480px) {
  .entry-screen {
    width: min(100%, 340px);
    gap: 0.85rem;
    padding-top: 1.75rem;
  }

  .feature-card {
    width: min(100%, 260px);
    padding: 0.7rem;
  }

  .feature-card img {
    height: 120px;
  }

  .button-title {
    letter-spacing: 0.12em;
  }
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


