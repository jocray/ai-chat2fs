import { defineConfig } from 'vite';

export default defineConfig({
  base: '/ai-chat2fs/',
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false,
    cssCodeSplit: false,
  },
  server: {
    port: 5173,
    open: false,
  },
});