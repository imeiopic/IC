import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'url';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.spec.ts', 'src/**/*.test.ts'],
    exclude: ['test/**', 'functions/**', 'node_modules/**', 'dist/**']
  },
  // Ensure Vite knows how to resolve CSS from node_modules
  css: {
    devSourcemap: true
  }
});