import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { testContent } from './web/plugins/test-content.js';

export default defineConfig({
  root: 'web',
  base: '/TestprepCNN/',
  envDir: '..',
  plugins: [tailwindcss(), testContent()],
  build: { outDir: '../dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { port: 5199, strictPort: true },
});
