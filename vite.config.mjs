import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [vue()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // Vite 6 Requirement: plugins must be a factory function
  worker: {
    format: 'es',
    plugins: () => [vue()],
  },

  assetsInclude: ['**/*.wasm'],

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    reportCompressedSize: false,
    cssCodeSplit: true,

    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return undefined;
          }

          if (id.includes('pdfjs') || id.includes('vue-pdf-embed')) return 'vendor-pdf';
          if (id.includes('three')) return 'vendor-three';
          if (id.includes('@googlemaps')) return 'vendor-maps';
          if (id.includes('chart.js')) return 'vendor-charts';
          if (id.includes('firebase')) return 'vendor-firebase';
          if (id.includes('ethers')) return 'vendor-crypto';
          if (id.includes('bootstrap') || id.includes('bootstrap-icons')) return 'vendor-ui';
          if (id.includes('vue') || id.includes('vue-router') || id.includes('pinia')) return 'vendor-vue';
          return 'vendor';
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },

    chunkSizeWarningLimit: 1000,
    sourcemap: false,
  },
  
  server: {
    port: 3000,
    proxy: {
      '/api/dic': {
        target: 'http://127.0.0.1:3100',
        changeOrigin: true,
      },
      '/api/checkout': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
      '/api/stripe': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
    headers: {
      'Content-Type': 'application/javascript',
      'X-Content-Type-Options': 'nosniff'
    }
  },
});