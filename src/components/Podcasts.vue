<template>
  <div class="podcasts-page">
    <div class="podcasts-shell">
      <div class="podcasts-header">
        <div>
          <h1>Podcast</h1>
          <p>Explore the AI generated public talks shaping the Iopic World.</p>
        </div>
      </div>

      <div class="podcasts-layout">
        <ul class="podcast-list">
          <li
            v-for="podcast in podcasts"
            :key="podcast.title"
            :class="['podcast-item', { active: activePodcast.title === podcast.title }]"
          >
            <button type="button" class="podcast-button" @click="selectPodcast(podcast)">
              {{ podcast.title }}
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div v-if="isModalOpen" class="podcast-modal" @click.self="closeModal">
      <div class="podcast-modal-card">
        <div class="podcast-modal-header">
          <h2>{{ activePodcast.title }}</h2>
          <div class="podcast-modal-actions">
            <button type="button" class="open-tab-link" @click="openPodcast(activePodcast)">
              Open in new tab
            </button>
            <button type="button" class="close-button" @click="closeModal">×</button>
          </div>
        </div>
        <div class="podcast-placeholder">
          <p>
            This podcast is hosted outside the app and cannot be embedded in a browser frame
            because of the site’s content security policy.
          </p>
          <button type="button" class="open-podcast-button" @click="openPodcast(activePodcast)">
            Open podcast
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface Podcast {
  title: string;
  url: string;
}

const podcasts: Podcast[] = [
  { title: 'The 16-Thread Reality Manifesto', url: 'https://speechify.app.link/TuS7X3gab5b' },
  { title: 'The IOPIC 16-Thread Edict: Hardcoding Reality', url: 'https://speechify.app.link/YJlg7SMdb5b' },
  { title: 'The System Failure: Why Scarcity Is Obsolete', url: 'https://speechify.app.link/MMvtN1Ue14b' },
  { title: 'The Death of the Isolated Self: Collective Logic', url: 'https://speechify.app.link/UK56pxvm14b' },
  { title: 'I = VR²: The Physics Behind \'Mathematical Peace\'', url: 'https://speechify.app.link/SJbXHr6ab5b' },
  { title: 'I = VR^2: The Math of Identity and Vision', url: 'https://speechify.app.link/ZoLwuP3m14b' },
  { title: 'Humanity as Code: The Iopic Framework', url: 'https://speechify.app.link/FcfWw5jn14b' },
  { title: 'I=VR²: Is Your Identity Just Code?', url: 'https://speechify.app.link/JKGxgoqo14b' },
  { title: 'Why Pure Positivity Is a Neurological Trap', url: 'https://speechify.app.link/RhnEy47E94b' },
  { title: 'Are Human Flaws Just Fixable Software Bugs', url: 'https://speechify.app.link/A5VE1RhF94b' },
  { title: 'Iopic: Upgrading the Internet\'s Operating System', url: 'https://speechify.app.link/ZCXtFduF94b' },
  { title: 'Kernel That Purges Debt and Corrects Greed', url: 'https://speechify.app.link/2a65rx99a5b' },
];

const activePodcast = ref<Podcast>(podcasts[0]);
const isModalOpen = ref(false);

const selectPodcast = (podcast: Podcast) => {
  activePodcast.value = podcast;
  isModalOpen.value = true;
};

const openPodcast = (podcast: Podcast) => {
  window.open(podcast.url, '_blank', 'noopener,noreferrer');
  closeModal();
};

const closeModal = () => {
  isModalOpen.value = false;
};
</script>

<style scoped>
.podcasts-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2rem 1rem;
  background: linear-gradient(135deg, #0f172a, #111827);
  color: #f8fafc;
}

.podcasts-shell {
  width: min(1000px, 100%);
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.3);
}

.podcasts-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

h1 {
  margin-bottom: 0.5rem;
}

p {
  margin-bottom: 0;
  color: #cbd5e1;
}

.podcasts-layout {
  display: grid;
  gap: 1rem;
}

.podcast-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.75rem;
}

.podcast-item {
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.55);
}

.podcast-item.active {
  border-color: #7dd3fc;
  box-shadow: 0 0 0 1px rgba(125, 211, 252, 0.25);
}

.podcast-button {
  width: 100%;
  padding: 0.9rem 1rem;
  background: transparent;
  border: 0;
  color: #f8fafc;
  text-align: left;
  cursor: pointer;
  font: inherit;
}

.podcast-button:hover {
  background: rgba(125, 211, 252, 0.12);
}

.podcast-modal {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(2, 6, 23, 0.85);
}

.podcast-modal-card {
  width: min(1200px, 100%);
  height: min(90vh, 900px);
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  overflow: hidden;
  background: #020617;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}

.podcast-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(15, 23, 42, 0.96);
}

.podcast-modal-header h2 {
  margin: 0;
  font-size: 1rem;
}

.podcast-modal-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.open-tab-link {
  color: #7dd3fc;
  text-decoration: none;
  font-size: 0.95rem;
  background: transparent;
  border: 0;
  padding: 0;
  cursor: pointer;
  font: inherit;
}

.open-tab-link:hover {
  text-decoration: underline;
}

.podcast-placeholder {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 2rem;
  text-align: center;
  background: rgba(15, 23, 42, 0.8);
  color: #e2e8f0;
}

.podcast-placeholder p {
  max-width: 40rem;
  margin: 0;
  line-height: 1.6;
}

.open-podcast-button {
  border: 0;
  border-radius: 999px;
  padding: 0.8rem 1.2rem;
  background: #7dd3fc;
  color: #082f49;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.close-button {
  border: 0;
  background: transparent;
  color: #f8fafc;
  font-size: 1.5rem;
  cursor: pointer;
}

</style>
