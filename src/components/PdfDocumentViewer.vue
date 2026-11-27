<template>
  <div class="pdf-doc-viewer">
    <div v-if="documentsList.length === 0" class="empty-state">
      No PDFs found in <code>Firebase Storage /pdfs</code>.
    </div>

    <template v-else>
      <div class="viewer-toolbar">
        <label class="document-selector">
          <span>Document</span>
          <select v-model="selectedIndex">
            <option v-for="(documentItem, index) in documentsList" :key="documentItem.key" :value="index">
              {{ documentItem.label }}
            </option>
          </select>
        </label>

        <div class="viewer-actions">
          <button type="button" class="tool-button" @click="zoomOut" :disabled="zoom <= 0.5">−</button>
          <span class="zoom-label">{{ zoomPercent }}%</span>
          <button type="button" class="tool-button" @click="zoomIn" :disabled="zoom >= 2">＋</button>
          <button type="button" class="tool-button" @click="fitToWidth">Fit</button>
        </div>
      </div>

      <div class="page-controls">
        <button type="button" class="nav-button" @click="previousPage" :disabled="currentPage <= 1">
          Previous
        </button>
        <span class="page-indicator">Page {{ currentPage }} / {{ totalPages }}</span>
        <button type="button" class="nav-button" @click="nextPage" :disabled="currentPage >= totalPages">
          Next
        </button>
      </div>

      <div class="pdf-stage" :style="{ width: `${Math.max(40, zoom * 100)}%` }">
        <VuePdfEmbed
          v-if="currentDocumentUrl"
          :key="`${currentDocumentUrl}-${currentPage}`"
          :source="currentDocumentUrl"
          :page="currentPage"
          class="pdf-embed"
          @rendered="handleRendered"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs';
import VuePdfEmbed from 'vue-pdf-embed';

GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';

export type PdfDocumentItem = string | { name: string; label?: string; path?: string };

const props = withDefaults(
  defineProps<{
    documents?: PdfDocumentItem[];
    basePath?: string;
    initialPage?: number;
  }>(),
  {
    documents: () => [],
    basePath: '/pdfs',
    initialPage: 1,
  },
);

const selectedIndex = ref(0);
const currentPage = ref(props.initialPage);
const totalPages = ref(1);
const zoom = ref(1);

function normalizeDocumentPath(rawPath = '', fallbackName = '') {
  const candidate = rawPath || fallbackName || '';
  if (!candidate) {
    return '';
  }

  try {
    const withoutLeadingSlash = candidate.replace(/^\/+/, '');
    const decoded = decodeURI(withoutLeadingSlash);
    return `/${decoded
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

const documentsList = computed(() =>
  props.documents.map((documentItem, index) => {
    if (typeof documentItem === 'string') {
      const name = documentItem.replace(/^\/+/, '');
      const path = normalizeDocumentPath(`${props.basePath.replace(/\/$/, '')}/${name}`, name);
      return {
        key: `${name}-${index}`,
        label: name.split('/').pop() || name,
        name,
        path,
      };
    }

    const name = documentItem.name.replace(/^\/+/, '');
    const path = normalizeDocumentPath(documentItem.path || `${props.basePath.replace(/\/$/, '')}/${name}`, name);
    return {
      key: `${name}-${index}`,
      label: documentItem.label || name.split('/').pop() || name,
      name,
      path,
    };
  }),
);

const currentDocument = computed(() => documentsList.value[selectedIndex.value] ?? null);
const currentDocumentUrl = computed(() => currentDocument.value?.path || '');
const zoomPercent = computed(() => Math.round(zoom.value * 100));

function normalizeIndex() {
  if (selectedIndex.value >= documentsList.value.length) {
    selectedIndex.value = Math.max(0, documentsList.value.length - 1);
  }
}

watch(
  () => props.documents,
  () => {
    normalizeIndex();
    currentPage.value = props.initialPage;
    totalPages.value = 1;
  },
  { deep: true },
);

watch(
  selectedIndex,
  () => {
    currentPage.value = props.initialPage;
    totalPages.value = 1;
  },
);

function zoomIn() {
  zoom.value = Number(Math.min(2, zoom.value + 0.1).toFixed(2));
}

function zoomOut() {
  zoom.value = Number(Math.max(0.5, zoom.value - 0.1).toFixed(2));
}

function fitToWidth() {
  zoom.value = 1;
}

function previousPage() {
  if (currentPage.value > 1) {
    currentPage.value -= 1;
  }
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value += 1;
  }
}

function handleRendered(pdf: { numPages?: number } | undefined) {
  const resolvedPages = Number(pdf?.numPages ?? totalPages.value ?? 1);
  totalPages.value = Number.isFinite(resolvedPages) && resolvedPages > 0 ? resolvedPages : 1;

  if (currentPage.value > totalPages.value) {
    currentPage.value = totalPages.value;
  }
}
</script>

<style scoped>
.pdf-doc-viewer {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 1rem;
  color: #e8eefb;
  background: #0d1324;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 14px;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.28);
}

.empty-state {
  padding: 2rem;
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.06);
  border: 1px dashed rgba(148, 163, 184, 0.4);
  color: #dfe7f5;
}

.viewer-toolbar,
.page-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.document-selector {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.95rem;
  color: #d9e3f7;
}

.document-selector select {
  padding: 0.55rem 0.8rem;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.85);
  color: #edf2ff;
  min-width: 220px;
}

.viewer-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.tool-button,
.nav-button {
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(15, 23, 42, 0.9);
  color: #edf2ff;
  border-radius: 10px;
  padding: 0.55rem 0.8rem;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.tool-button:hover,
.nav-button:hover {
  transform: translateY(-1px);
}

.tool-button:disabled,
.nav-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}

.zoom-label,
.page-indicator {
  min-width: 80px;
  text-align: center;
  font-weight: 600;
  color: #edf2ff;
}

.pdf-stage {
  width: 100%;
  margin: 0 auto;
  padding: 0.75rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(148, 163, 184, 0.14);
  overflow-x: auto;
}

.pdf-embed {
  width: 100%;
  display: block;
  border-radius: 8px;
  background: #fff;
}
</style>
