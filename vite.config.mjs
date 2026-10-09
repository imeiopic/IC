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
    outDir: 'dist/public',
    emptyOutDir: true,
    
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('firebase')) return 'vendor-firebase';
            if (id.includes('ethers')) return 'vendor-crypto';
            return 'vendor';
          }
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },

    chunkSizeWarningLimit: 1000,
    sourcemap: !!process.env.VITE_SENTRY_DSN,
  },
  
  server: {
    port: 3000,
    proxy: {
      '/api/dic': {
        target: 'http://127.0.0.1:3100',
        changeOrigin: true,
      },
    },
    headers: {
      'Content-Type': 'application/javascript',
      'X-Content-Type-Options': 'nosniff'
    }
  },
});