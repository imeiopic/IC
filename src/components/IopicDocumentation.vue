<template>
  <div class="iopic-docs">
    <header class="doc-header">
      <div>
        <p class="eyebrow">IOPIC Protocol</p>
        <h1>Documentation</h1>
      </div>
      <a class="drive-link" :href="googleDriveUrl" target="_blank" rel="noopener noreferrer">
        Open original file
      </a>
    </header>

    <div class="viewer-toolbar">
      <div class="viewer-actions">
        <button type="button" class="tool-button" @click="zoomOut" :disabled="zoom <= 0.5">−</button>
        <span class="zoom-label">{{ zoomPercent }}%</span>
        <button type="button" class="tool-button" @click="zoomIn" :disabled="zoom >= 2">＋</button>
        <button type="button" class="tool-button" @click="fitToWidth">Fit</button>
      </div>
    </div>

    <div v-if="pdfLoadError" class="error-state">
      The PDF could not be loaded from Google Drive. Please open the file in a new tab instead.
    </div>

    <div v-else class="pdf-stage" :style="{ width: `${Math.max(40, zoom * 100)}%` }">
      <VuePdfEmbed
        :key="pdfUrl"
        :source="pdfUrl"
        class="pdf-embed"
        @rendered="handleRendered"
        @error="handleError"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs';
import PdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import VuePdfEmbed from 'vue-pdf-embed';

GlobalWorkerOptions.workerSrc = PdfWorker;

const googleDriveUrl = 'https://drive.google.com/file/d/1NnZClOmwig7T6AsszMIOx9j8PY0ZKnIx/view?usp=sharing';
const fileId = '1NnZClOmwig7T6AsszMIOx9j8PY0ZKnIx';
const pdfUrl = computed(() => `https://drive.google.com/uc?export=view&id=${fileId}`);
const zoom = ref(1);
const pdfLoadError = ref(false);

const zoomPercent = computed(() => Math.round(zoom.value * 100));

function zoomIn() {
  zoom.value = Number(Math.min(2, zoom.value + 0.1).toFixed(2));
}

function zoomOut() {
  zoom.value = Number(Math.max(0.5, zoom.value - 0.1).toFixed(2));
}

function fitToWidth() {
  zoom.value = 1;
}

function handleRendered() {
  pdfLoadError.value = false;
}

function handleError() {
  pdfLoadError.value = true;
}
</script>

<style scoped>
.iopic-docs {
  max-width: 1100px;
  margin: 2rem auto;
  padding: 1.5rem;
  background: #0d1324;
  color: #edf2ff;
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.28);
}

.doc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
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
  font-size: clamp(2rem, 4vw, 2.8rem);
}

.drive-link {
  color: #9ad0ff;
  text-decoration: none;
  font-weight: 600;
}

.drive-link:hover {
  text-decoration: underline;
}

.viewer-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
}

.viewer-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.tool-button {
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(15, 23, 42, 0.9);
  color: #edf2ff;
  border-radius: 10px;
  padding: 0.55rem 0.8rem;
  cursor: pointer;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.tool-button:hover {
  transform: translateY(-1px);
}

.tool-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}

.zoom-label {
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

.error-state {
  padding: 2rem;
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.06);
  border: 1px dashed rgba(148, 163, 184, 0.4);
  color: #dfe7f5;
}
</style>
