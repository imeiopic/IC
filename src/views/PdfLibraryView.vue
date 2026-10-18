<template>
  <main class="pdf-library-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">Document Library</p>
        <h1>System Document Viewer</h1>
      </div>
    </header>

    <div v-if="isLoading" class="loading-state">Loading documents…</div>

    <PdfDocumentViewer
      v-else
      :documents="documents"
      :base-path="basePath"
    />
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import PdfDocumentViewer from '@/components/PdfDocumentViewer.vue';

const basePath = '/sysdocs';
const documents = ref<Array<string | { name: string; label?: string; path?: string }>>([]);
const isLoading = ref(true);

function normalizeDocumentPath(path: string) {
  const candidate = path.trim();
  if (!candidate) {
    return '';
  }

  try {
    const decoded = decodeURI(candidate);
    return `/${decoded
      .replace(/^\/+/, '')
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/')}`;
  } catch {
    return `/${candidate
      .replace(/^\/+/, '')
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/')}`;
  }
}

async function loadManifest() {
  try {
    const response = await fetch(`${basePath}/index.json`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Manifest request failed with status ${response.status}`);
    }

    const data = await response.json();
    const fallbackDocuments = [
      { name: 'iopic.pdf', label: 'IOPIC.pdf', path: '/sysdocs/iopic.pdf' },
      { name: 'logicoflife .pdf', label: 'Logic of Life', path: '/sysdocs/logicoflife%20.pdf' },
    ];

    const normalizedDocuments = (Array.isArray(data) && data.length > 0 ? data : fallbackDocuments)
      .map((entry) => {
        if (typeof entry === 'string') {
          const normalizedName = entry.replace(/^\/+/, '');
          return {
            name: normalizedName,
            label: normalizedName.split('/').pop() || normalizedName,
            path: normalizeDocumentPath(`${basePath}/${normalizedName}`),
          };
        }

        if (entry && typeof entry.name === 'string') {
          const normalizedName = entry.name.replace(/^\/+/, '');
          const fallbackPath = `${basePath}/${normalizedName}`;
          return {
            name: normalizedName,
            label: entry.label || normalizedName.split('/').pop() || normalizedName,
            path: normalizeDocumentPath(entry.path || fallbackPath),
          };
        }

        return null;
      })
      .filter(Boolean) as Array<string | { name: string; label?: string; path?: string }>;

    documents.value = normalizedDocuments;
  } catch (error) {
    console.warn('[PdfLibraryView] No manifest found; using bundled fallback documents.', error);
    documents.value = [
      { name: 'iopic.pdf', label: 'IOPIC.pdf', path: '/sysdocs/iopic.pdf' },
      { name: 'logicoflife .pdf', label: 'Logic of Life', path: '/sysdocs/logicoflife%20.pdf' },
    ];
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  loadManifest();
});
</script>

<style scoped>
.pdf-library-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #050b17 0%, #0c1221 100%);
  padding: 2rem 1rem 3rem;
  color: #edf2ff;
}

.page-header {
  max-width: 1100px;
  margin: 0 auto 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.eyebrow {
  margin: 0 0 0.5rem;
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.18rem;
  color: #8ca9ff;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
}

.loading-state {
  max-width: 1100px;
  margin: 0 auto;
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(15, 23, 42, 0.7);
  border-radius: 14px;
  padding: 2rem;
  color: #dfe7f5;
}
</style>
