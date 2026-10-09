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
    outDir: 'dist/public',
    sourcemap: false, // Critical: Disables source maps to avoid CSP block errors
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@firebase') || id.includes('firebase')) return 'vendor-firebase';
            if (id.includes('ethers') || id.includes('stripe')) return 'vendor-crypto';
            return 'vendor';
          }
        }
      }
    },
    chunkSizeWarningLimit: 600
  }
});