<template>
  <div class="home-container">
    <div
      v-if="isPortalVisible"
      class="portal-loading"
      :class="{
        'portal-loading--exiting': isPortalExiting && portalPhase === 'white',
        'portal-loading--rendered': portalPhase === 'rendered',
        'portal-loading--black': portalPhase === 'black'
      }"
      role="status"
      aria-label="Entering the portal"
    >
      <img class="portal-image" :src="portalImage" alt="" />
      <div class="portal-spinner" aria-hidden="true"></div>
      <span>ENTERING THE VIRTUAL REAL EARTH</span>
    </div>

    <div class="home-shell" :class="{ 'home-shell--revealing': isHomeReady }">
      <AppNavbar :user="null" :role="null" :shieldActive="false" />

      <CContainer fluid class="home-substrate p-0 bg-black min-vh-100 d-flex flex-column align-items-center position-relative">
        <div class="full-page-background position-absolute inset-0"></div>
        <div class="ambient-glow position-absolute inset-0"></div>

        <main class="entry-screen" aria-label="Start face entry flow">
          <button
            class="hidden-live-link"
            :class="{ active: isImeOnlineActive }"
            type="button"
            @click="goToImeOnline"
          >
            IME ONLINE
          </button>

          <button
            class="feature-card face-join-card"
            type="button"
            aria-label="Start face entry"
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
            <img :src="faceJoinImage" alt="Enter the VRE" />
            <span class="button-title">Enter the VRE</span>
          </button>

          <button
            class="feature-card issac-join-card"
            type="button"
            aria-label="Join the ISSAC collaborative"
            @click="goToIssacJoin"
          >
            <div class="video-icon-wrap join-icon" aria-hidden="true">
              <svg class="feature-icon" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 1.5A6.5 6.5 0 1 1 1.5 8 6.5 6.5 0 0 1 8 1.5Zm0 2.3a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4Zm-1.2 1.8h2.4v2.3H9.1v1.5H6.9v-1.5H5.7V5.6h1.1Z" fill="currentColor" stroke="none"/>
              </svg>
            </div>
            <img :src="joinCalabImage" alt="Enter ISSAC collaborative" />
            <span class="button-title">Join ISSAC collaborative</span>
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

          <button class="funding-cta" type="button" aria-label="Fund the launch" @click="goToFunding">
            <span class="cta-main">Fund the launch</span>
          </button>

          <div class="funding-cta-meta" aria-label="Seed round • now raising • $1.5M target • investor access">
            <span class="cta-kicker">Seed round • now raising</span>
            <span class="cta-amount">$1.5M target • investor access</span>
          </div>

          <div class="hero-strip">
            <div class="hero-kicker">Now raising</div>
            <div class="hero-title-wrap">
              <div class="hero-title">IOPIC</div>
              <button class="hero-deck-link" type="button" @click="playIntroVideo">Open deck</button>
            </div>
            <button class="deck-preview" type="button" aria-label="Preview introduction" tabindex="-1" @click="playIntroVideo">Preview</button>
            <div class="hero-metrics" aria-label="Round metrics">
              <div>
                <span>Round</span>
                <strong>Seed</strong>
              </div>
              <div>
                <span>Target</span>
                <strong>$1.5M</strong>
              </div>
              <div>
                <span>Access</span>
                <strong>Investors</strong>
              </div>
            </div>
            <p class="hero-copy">A civic sovereign layer for the Virtual Real Earth—grounding people, devices, and communities in a resilient public mesh.</p>
          </div>
        </main>

        <IntroVideo :open="isIntroVideoOpen" @close="closeIntroVideo" />
      </CContainer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { CContainer } from '@coreui/vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import IntroVideo from '@/components/IntroVideo.vue';
import faceJoinImage from '@/assets/images/fevre.png';
import joinCalabImage from '@/assets/images/issac_symbol.png';
import faceLoginImage from '@/assets/images/facelogin.png';
import portalImage from '@/assets/images/portaltovre.jpg';

const router = useRouter();
const isPortalLoading = ref(true);
const isPortalVisible = ref(true);
const isPortalExiting = ref(false);
const portalPhase = ref<'black' | 'white' | 'rendered'>('black');
const isHomeReady = ref(false);
const isIntroVideoOpen = ref(false);
const isImeOnlineActive = ref(true);
let portalLoadingTimer: ReturnType<typeof setTimeout> | undefined;
let portalHideTimer: ReturnType<typeof setTimeout> | undefined;
let portalRenderTimer: ReturnType<typeof setTimeout> | undefined;

const triggerPortalExit = () => {
  if (isPortalExiting.value) {
    return;
  }

  isPortalVisible.value = true;
  isPortalExiting.value = true;
  portalPhase.value = 'white';

  if (portalRenderTimer) {
    clearTimeout(portalRenderTimer);
  }

  portalRenderTimer = setTimeout(() => {
    portalPhase.value = 'rendered';

    if (portalHideTimer) {
      clearTimeout(portalHideTimer);
    }

    portalHideTimer = setTimeout(() => {
      isPortalExiting.value = false;
      isPortalLoading.value = false;
      isPortalVisible.value = false;
      isHomeReady.value = true;
    }, 1200);
  }, 1500);
};

const preloadAssets = async () => {
  const images = [portalImage, faceJoinImage, joinCalabImage, faceLoginImage];

  await Promise.all(images.map((src) => new Promise<void>((resolve) => {
    const image = new Image();
    const finish = () => resolve();
    image.onload = finish;
    image.onerror = finish;
    image.src = src;
    queueMicrotask(finish);
  })));
};

onMounted(() => {
  document.body.style.background = '#000';
  document.body.style.color = '#fff';

  const startPortalSequence = async () => {
    isPortalLoading.value = true;
    isPortalVisible.value = true;
    isPortalExiting.value = false;
    portalPhase.value = 'black';

    await preloadAssets();

    if (portalLoadingTimer) {
      clearTimeout(portalLoadingTimer);
    }

    portalLoadingTimer = setTimeout(() => {
      triggerPortalExit();
    }, 1000);
  };

  void startPortalSequence();
});

onBeforeUnmount(() => {
  if (portalLoadingTimer) {
    clearTimeout(portalLoadingTimer);
  }

  if (portalHideTimer) {
    clearTimeout(portalHideTimer);
  }

  if (portalRenderTimer) {
    clearTimeout(portalRenderTimer);
  }

});

const playIntroVideo = () => {
  isIntroVideoOpen.value = true;
};

const closeIntroVideo = () => {
  isIntroVideoOpen.value = false;
};

const goToOnboarding = () => {
  router.push({ name: 'CreateMyWorld' });
};

const goToFaceLogin = () => {
  router.push({ name: 'FaceEntry' });
};

const goToImeOnline = () => {
  router.push({ name: 'ImeOnline' });
};

const goToFunding = () => {
  router.push({ name: 'Funding' });
};

const goToPinchIn = () => {
  router.push({ name: 'Pinchin' });
};

const goToIssacJoin = () => {
  router.push({ name: 'JoinISSACCollaborative' });
};
</script>

<style scoped>
.hero-badge {
  display: block;
  width: min(220px, 52vw);
  max-width: 100%;
  margin: 0 auto 0.75rem;
  object-fit: contain;
}

.hero-badge-label {
  margin-bottom: 0.5rem;
  color: #dbeafe;
  font-size: clamp(0.7rem, 2vw, 1.05rem);
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  text-align: center;
}

.deck-preview {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.portal-loading {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #000;
  opacity: 1;
  transition: background 0.7s ease, opacity 0.9s ease, filter 0.9s ease;
  filter: blur(0);
}

.portal-loading--black {
  background: #000;
}

.portal-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.12;
  transition: opacity 0.35s ease;
}

.portal-spinner {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.8);
  transform: translate(-50%, -50%) scale(0.25);
  animation: portalDotLoad 1.2s ease-in-out forwards;
}

@keyframes portalDotLoad {
  0% {
    transform: translate(-50%, -50%) scale(0.25);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.8);
  }
  50% {
    transform: translate(-50%, -50%) scale(1);
    box-shadow: 0 0 0 18px rgba(255, 255, 255, 0.15);
  }
  100% {
    transform: translate(-50%, -50%) scale(1.8);
    box-shadow: 0 0 0 40px rgba(255, 255, 255, 0.05);
  }
}

.portal-loading span {
  position: relative;
  z-index: 1;
  padding: 1rem;
  color: rgba(255, 255, 255, 0.82);
  font-size: clamp(0.75rem, 2.5vw, 1rem);
  font-weight: 700;
  letter-spacing: 0.22em;
  text-align: center;
  text-shadow: 0 2px 18px rgba(2, 6, 23, 0.9);
}

.portal-loading--exiting {
  background: #fff;
  opacity: 1;
  filter: blur(0) saturate(1.15);
}

.portal-loading--rendered {
  background: #000;
}

.portal-loading--exiting .portal-image {
  opacity: 0;
}

.portal-loading--exiting .portal-spinner {
  animation: portalDotBloom 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.portal-loading--rendered .portal-image {
  opacity: 1;
}

.portal-loading--rendered .portal-spinner {
  opacity: 0;
}

@keyframes portalDotBloom {
  0% {
    transform: translate(-50%, -50%) scale(1.8);
    box-shadow: 0 0 0 40px rgba(255, 255, 255, 0.05);
  }
  100% {
    transform: translate(-50%, -50%) scale(96);
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
  }
}

.portal-loading--exiting span {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.funding-cta-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.5rem;
  text-align: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.funding-cta-meta .cta-kicker,
.funding-cta-meta .cta-amount {
  display: block;
}

:global(html),
:global(body) {
  background: #000;
}

.home-container {
  min-height: 100vh;
  background: #000;
}

.home-shell {
  min-height: 100vh;
  background: #000;
  opacity: 0;
  visibility: hidden;
  transform: scale(1.12);
  transform-origin: center center;
  filter: blur(8px);
}

.home-shell--revealing {
  visibility: visible;
  animation: splashZoomOut 1.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes splashZoomOut {
  0% {
    opacity: 0;
    filter: blur(8px);
    transform: scale(1.12);
  }
  24% {
    opacity: 0.7;
    filter: blur(3px);
  }
  100% {
    opacity: 1;
    filter: blur(0);
    transform: scale(1);
  }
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

.hero-strip {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: min(100%, 380px);
  padding: 0.85rem 0.95rem 0.7rem;
  border-radius: 20px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.68), rgba(2, 6, 23, 0.5));
  border: 1px solid rgba(125, 211, 252, 0.2);
  box-shadow:
    0 16px 30px rgba(2, 6, 23, 0.24),
    inset 0 0 0 1px rgba(255, 255, 255, 0.02),
    0 0 24px rgba(34, 211, 238, 0.08);
}

.hero-kicker {
  color: #7dd3fc;
  font-size: 0.56rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  font-weight: 700;
}

.hero-title-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 0.5rem;
}

.hero-title {
  color: #f8fafc;
  font-size: clamp(1.2rem, 3vw, 1.8rem);
  font-weight: 900;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.hero-deck-link {
  border: 1px solid rgba(125, 211, 252, 0.38);
  background: rgba(8, 47, 73, 0.4);
  color: #e0f2fe;
  border-radius: 999px;
  padding: 0.42rem 0.7rem;
  font-size: 0.48rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color 150ms ease, transform 150ms ease;
}

.hero-deck-link:hover,
.hero-deck-link:focus-visible {
  transform: translateY(-1px);
  border-color: rgba(125, 211, 252, 0.7);
  outline: none;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
  width: 100%;
  margin-top: 0.1rem;
}

.hero-metrics div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.12rem;
  padding: 0.42rem 0.3rem;
  border-radius: 12px;
  background: rgba(8, 47, 73, 0.2);
  border: 1px solid rgba(125, 211, 252, 0.12);
}

.hero-metrics span {
  color: #a5f3fc;
  font-size: 0.48rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.hero-metrics strong {
  color: #f8fafc;
  font-size: 0.68rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.hero-copy {
  margin: 0;
  color: #dbeafe;
  font-size: 0.7rem;
  line-height: 1.6;
  letter-spacing: 0.06em;
  text-align: center;
  text-transform: uppercase;
  max-width: 26rem;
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

.issac-join-card {
  border-color: rgba(125, 211, 252, 0.5);
  background: linear-gradient(180deg, rgba(10, 30, 40, 0.82), rgba(15, 23, 42, 0.68));
}

.hidden-live-link {
  appearance: none;
  border: 1px solid rgba(103, 232, 249, 0.22);
  background: rgba(2, 6, 23, 0.35);
  color: rgba(224, 242, 254, 0.8);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  font-size: 0.52rem;
  font-weight: 700;
  padding: 0.55rem 0.8rem;
  border-radius: 999px;
  cursor: pointer;
  transition: opacity 0.2s ease, transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.hidden-live-link.active {
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.22), rgba(16, 185, 129, 0.24));
  border-color: rgba(110, 231, 183, 0.9);
  color: #ecfeff;
  box-shadow:
    0 0 0 1px rgba(110, 231, 183, 0.38),
    0 0 18px rgba(45, 212, 191, 0.52),
    0 0 38px rgba(34, 211, 238, 0.32);
}

.funding-cta {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.28rem;
  width: min(100%, 340px);
  padding: 1rem 1.2rem 0.95rem;
  border-radius: 18px;
  color: #f8fafc;
  cursor: pointer;
  overflow: hidden;
  transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
  border: 1px solid rgba(125, 211, 252, 0.52);
  background: linear-gradient(135deg, rgba(8, 47, 73, 0.96), rgba(14, 116, 144, 0.9));
  box-shadow:
    0 18px 38px rgba(209, 229, 242, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 0 22px rgba(34, 211, 238, 0.18);
}

.funding-cta::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: linear-gradient(90deg, rgba(34, 211, 238, 0.2), rgba(125, 211, 252, 0.95), rgba(34, 211, 238, 0.2));
}

.cta-kicker {
  display: block;
  color: #bae6fd;
  font-size: 0.55rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  font-weight: 700;
}

.cta-main {
  display: block;
  color: #f8fafc;
  font-size: 0.76rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 800;
}

.cta-amount {
  display: block;
  color: #dbeafe;
  font-size: 0.58rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 700;
}

.feature-card::before,
.funding-cta::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 0%, rgba(125, 211, 252, 0.12) 42%, transparent 100%);
  transform: translateX(-110%);
  transition: transform 0.75s ease;
}

.feature-card:hover::before,
.feature-card:focus-visible::before,
.funding-cta:hover::before,
.funding-cta:focus-visible::before {
  transform: translateX(110%);
}

.hidden-live-link:hover,
.hidden-live-link:focus-visible,
.feature-card:hover,
.feature-card:focus-visible,
.funding-cta:hover,
.funding-cta:focus-visible {
  transform: translateY(-4px);
  border-color: rgba(125, 251, 252, 0.58);
  box-shadow:
    0 32px 72px rgba(14, 116, 144, 0.28),
    0 0 24px rgba(34, 211, 238, 0.12),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
  outline: none;
}

.hidden-live-link.active:hover,
.hidden-live-link.active:focus-visible {
  box-shadow:
    0 0 0 1px rgba(110, 231, 183, 0.5),
    0 0 22px rgba(45, 212, 191, 0.74),
    0 0 52px rgba(34, 211, 238, 0.44);
}

.feature-card img {
  display: block;
  width: 100%;
  height: 150px;
  object-fit: contain;
  object-position: center;
  background: rgba(2, 6, 23, 0.72);
  border-radius: 16px;
  border: 1px solid rgba(148, 163, 184, 0.18);
}

.video-icon-wrap {
  position: absolute;
  top: 0.72rem;
  right: 0.72rem;
  width: 2.2rem;
  height: 2.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.7);
  border: 1px solid rgba(125, 211, 252, 0.3);
  box-shadow: 0 0 24px rgba(56, 189, 248, 0.1);
  z-index: 1;
}

.feature-icon {
  width: 1.1rem;
  height: 1.1rem;
  color: #e0f2fe;
}

.button-title {
  display: block;
  width: 100%;
  text-align: center;
  color: #f8fafc;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-size: 0.72rem;
  text-shadow: 0 0 12px rgba(125, 211, 252, 0.2);
}

.intro-video-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(2, 6, 23, 0.76);
  backdrop-filter: blur(8px);
}

.intro-video-panel {
  position: relative;
  width: min(100%, 980px);
  aspect-ratio: 16 / 9;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid rgba(125, 211, 252, 0.3);
  background: rgba(15, 23, 42, 0.9);
  box-shadow: 0 30px 80px rgba(2, 6, 23, 0.6);
}

.intro-video {
  width: 100%;
  height: 100%;
  border: 0;
}

.close-intro-video {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 2;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid rgba(125, 211, 252, 0.4);
  border-radius: 999px;
  background: rgba(2, 6, 23, 0.7);
  color: #f8fafc;
  font-size: 1.6rem;
  line-height: 1;
  cursor: pointer;
}

@media (max-width: 768px) {
  .entry-screen {
    width: min(100%, 440px);
    padding: 1.5rem 0.85rem 2rem;
    gap: 0.8rem;
  }

  .hero-strip {
    width: min(100%, 330px);
    padding: 0.7rem 0.8rem 0.6rem;
  }

  .hero-title-wrap {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .hero-title {
    letter-spacing: 0.12em;
  }

  .hero-copy {
    font-size: 0.62rem;
    letter-spacing: 0.08em;
  }

  .feature-card,
  .funding-cta {
    width: min(100%, 320px);
  }

  .feature-card img {
    height: 130px;
  }

  .button-title,
  .cta-main,
  .cta-amount {
    letter-spacing: 0.08em;
  }

  .portal-loading span {
    letter-spacing: 0.16em;
    padding: 1rem 0.8rem;
  }
}

@media (max-width: 480px) {
  .home-substrate {
    padding-top: 0;
  }

  .entry-screen {
    gap: 0.7rem;
    padding: 1rem 0.75rem 1.5rem;
  }

  .hero-kicker {
    letter-spacing: 0.14em;
  }

  .hero-badge-label {
    letter-spacing: 0.12em;
  }

  .hero-metrics {
    grid-template-columns: 1fr;
  }

  .hero-metrics div {
    padding: 0.5rem;
  }

  .feature-card {
    padding: 0.7rem;
  }

  .feature-card img {
    height: 110px;
  }

  .button-title {
    font-size: 0.64rem;
  }

  .funding-cta {
    padding: 0.85rem 0.9rem;
  }

  .cta-kicker,
  .cta-main,
  .cta-amount {
    letter-spacing: 0.12em;
    text-align: center;
  }

  .portal-loading {
    background: #020617;
  }

  .portal-loading img {
    inset: 50% auto auto 50%;
    width: min(92vw, 520px);
    height: min(62vh, 420px);
    object-fit: contain;
    object-position: center;
    transform: translate(-50%, -50%) scale(1.02);
    border-radius: 18px;
    box-shadow: 0 18px 40px rgba(2, 6, 23, 0.42);
  }

  .portal-loading span {
    font-size: 0.65rem;
    letter-spacing: 0.12em;
  }

}
</style>
