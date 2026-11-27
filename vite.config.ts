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
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          const normalizedPath = id.split('node_modules/')[1] ?? '';
          const pkgName = normalizedPath.split('/')[0];

          if (pkgName.startsWith('@firebase') || pkgName === 'firebase') return 'vendor-firebase';
          if (pkgName === 'vue' || pkgName === 'vue-router' || pkgName === 'pinia') return 'vendor-vue';
          if (pkgName === 'chart.js' || pkgName === 'vue-chartjs') return 'vendor-chart';
          if (pkgName === 'three' || pkgName === 'leaflet' || pkgName === '@googlemaps' || pkgName === 'mermaid' || pkgName === 'face-api.js' || pkgName === 'qr-scanner') return 'vendor-visual';
          if (pkgName === 'ethers' || pkgName === 'stripe' || pkgName === 'zod') return 'vendor-crypto';
          if (pkgName.startsWith('@coreui') || pkgName === 'bootstrap' || pkgName === 'bootstrap-icons') return 'vendor-ui';
          if (pkgName.startsWith('@sentry') || pkgName === 'mitt') return 'vendor-runtime';

          return 'vendor-commons';
        }
      }
    },
    chunkSizeWarningLimit: 600
  }
});