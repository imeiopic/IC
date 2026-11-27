<script setup lang="ts">
import { computed, ref } from 'vue';

type DocumentEntry = {
  title: string;
  url: string;
};

const documents: DocumentEntry[] = [
  {
    title: 'AI IO Interaction',
    url: 'https://docs.google.com/document/d/e/2PACX-1vSkQE9ZyHfcabzRw_F7JBXAFTCLNJ2YyB4QgK-HggbLgJ7aBuKQg-qTeur6XA9oQE3T30mxWgakDzgR/pub',
  },
  {
    title: 'ERA of Unified Awareness',
    url: 'https://docs.google.com/document/d/e/2PACX-1vTC5AzkZNc_Vt2coyvybNwnoRlGpvyuo-AtfWWka1e3v8LA3qE4tmei4wnshDErhNlPbv2PJ6sBDr5n/pub',
  },
  {
    title: 'IOPIC 0.1',
    url: 'https://docs.google.com/document/d/e/2PACX-1vSCm6AI3kVQvyn2ih4yglWRVzzM62KR5MkENquyWfzxDSev424hMy0Hb4GUo6TmURFMJFyxDOtlT-oc/pub',
  },
  {
    title: 'Mathematical Proof',
    url: 'https://docs.google.com/document/d/e/2PACX-1vSVUwrCioQB-jY2p77V1EYwhuM_2v49DQYMhST4IOPnh0avmT-VUfK8o_kDow_t1VSBQN9rInQUCalG/pub',
  },
  {
    title: 'Relative Realty',
    url: 'https://docs.google.com/document/d/e/2PACX-1vTH9QL13NNftFAm_GWxuv6LHv-9O88sNekUvx8xo3DRyYZ9i3bXB6MHKk1K3aT6YqlDKrltejEGazbJ/pub',
  },
  {
    title: 'THE FOUR I\'S (iiii)',
    url: 'https://docs.google.com/document/d/e/2PACX-1vQaDUfSf7kIc7WOPA8ThmJEpKL_sUhKybJo0bLsaF2UDWSro60qwSDcRlpBbSKesaJv26lD7V4hW38h/pub',
  },
  {
    title: 'The Logic of Life',
    url: 'https://docs.google.com/document/d/e/2PACX-1vSEQtvx8Pxsa9qTYXWRN_bnyJOqlJvTf_idashWzTrcs6e6s2jhoX0lib76JNyQKdvX9py6ymmmdFd1/pub',
  },
];

const selectedTitle = ref(documents[0]?.title ?? '');

const selectedDocument = computed(
  () => documents.find((document) => document.title === selectedTitle.value) ?? documents[0],
);

function openDocument(document: DocumentEntry) {
  selectedTitle.value = document.title;
  window.open(document.url, '_blank', 'noopener,noreferrer');
}

function selectDocument(title: string) {
  selectedTitle.value = title;
}
</script>

<template>
  <div class="sys-docs-page">
    <header class="sys-docs-header">
      <div>
        <p class="eyebrow">System Documents</p>
        <h1>Knowledge Library</h1>
      </div>
      <a
        v-if="selectedDocument"
        class="open-link"
        :href="selectedDocument.url"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open original document
      </a>
    </header>

    <div class="documents-layout">
      <aside class="document-list" aria-label="System documents">
        <button
          v-for="document in documents"
          :key="document.title"
          type="button"
          class="document-item"
          :class="{ active: selectedDocument && selectedDocument.title === document.title }"
          @click="openDocument(document)"
        >
          <span class="document-title">{{ document.title }}</span>
          <span class="document-meta">Google Doc</span>
        </button>
      </aside>

      <main v-if="selectedDocument" class="viewer-panel">
        <div class="doc-preview-card">
          <p class="preview-label">Selected document</p>
          <h2>{{ selectedDocument.title }}</h2>
          <p>
            This document opens in a separate browser window so it stays readable without embedding a restricted Google Doc preview inside the app.
          </p>
          <a
            class="preview-action"
            :href="selectedDocument.url"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in new window
          </a>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.sys-docs-page {
  min-height: 100vh;
  padding: 2rem clamp(1rem, 3vw, 2rem);
  background:
    radial-gradient(circle at top, rgba(96, 165, 250, 0.2), transparent 28%),
    linear-gradient(180deg, #020817 0%, #0f172a 100%);
  color: #ebf3ff;
}

.sys-docs-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  max-width: 1380px;
  margin: 0 auto 1.5rem;
}

.eyebrow {
  margin: 0 0 0.4rem;
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.18rem;
  text-transform: uppercase;
  color: #9cc4ff;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3rem);
}

.open-link {
  color: #9cc4ff;
  text-decoration: none;
  font-weight: 700;
}

.open-link:hover {
  text-decoration: underline;
}

.documents-layout {
  display: grid;
  grid-template-columns: minmax(240px, 320px) minmax(0, 1fr);
  gap: 1.5rem;
  max-width: 1380px;
  margin: 0 auto;
  align-items: start;
}

.document-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 18px;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.28);
}

.document-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  padding: 0.9rem 1rem;
  border: 1px solid rgba(148, 163, 184, 0.12);
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.76);
  color: #edf3ff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, transform 0.18s ease, background 0.18s ease;
}

.document-item:hover {
  transform: translateY(-1px);
  border-color: rgba(147, 197, 253, 0.42);
}

.document-item.active {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.22), rgba(14, 116, 144, 0.12));
  border-color: rgba(96, 165, 250, 0.52);
}

.document-title {
  display: block;
  font-weight: 700;
}

.document-meta {
  display: block;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #a7b9d8;
}

.viewer-panel {
  min-width: 0;
  padding: 0.5rem 0;
}

.doc-preview-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 440px;
  padding: clamp(1.25rem, 3vw, 2rem);
  border-radius: 22px;
  border: 1px solid rgba(96, 165, 250, 0.26);
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.7));
  box-shadow: 0 18px 36px rgba(2, 6, 23, 0.2);
}

.preview-label {
  margin: 0 0 0.75rem;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #9cc4ff;
}

.doc-preview-card h2 {
  margin: 0;
  font-size: clamp(1.8rem, 3vw, 2.7rem);
  letter-spacing: -0.05em;
}

.doc-preview-card p {
  margin: 1rem 0 0;
  max-width: 42rem;
  color: #d7e4ff;
  line-height: 1.7;
}

.preview-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  margin-top: 1.5rem;
  padding: 0.8rem 1.2rem;
  border-radius: 12px;
  background: linear-gradient(135deg, #60a5fa, #22d3ee);
  color: #081425;
  text-decoration: none;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.preview-action:hover {
  filter: brightness(1.04);
}

@media (max-width: 860px) {
  .sys-docs-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .documents-layout {
    grid-template-columns: 1fr;
  }
}
</style>
