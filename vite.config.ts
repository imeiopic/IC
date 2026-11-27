import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  
  // 1. Resolve aliases
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    }
  },

  // 2. Fix the Worker MIME type & Module format
  worker: {
    format: 'es',
    plugins: () => [vue()],// Ensure plugins are shared if needed
  },

  // 3. Fix the CSP and MIME type serving in Dev
  server: {
    headers: {
      'Content-Type': 'application/javascript', // Standard for ES modules
    }
  },

  build: {
    outDir: 'dist',
    sourcemap: false,
    cssCodeSplit: true,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-firebase': [
            'firebase',
            '@firebase/app',
            '@firebase/auth',
            '@firebase/firestore',
            '@firebase/storage',
            '@firebase/messaging',
            '@firebase/analytics',
          ],
          'vendor-pdf': [
            'pdfjs-dist',
            'pdf-lib',
          ],
          'vendor-vue': [
            'vue',
            'vue-router',
            'pinia',
          ],
          'vendor-visual': [
            'three',
            'leaflet',
            '@googlemaps/js-api-loader',
            'mermaid',
            'face-api.js',
            'qr-scanner',
          ],
          'vendor-crypto': [
            'ethers',
            'stripe',
            'zod',
          ],
          'vendor-ui': [
            '@coreui/vue',
            '@coreui/coreui',
            'bootstrap',
            'bootstrap-icons',
          ],
          'vendor-charts': [
            'chart.js',
            'vue-chartjs',
          ],
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
      }
    },
    chunkSizeWarningLimit: 1000
  }
});