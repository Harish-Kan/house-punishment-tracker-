/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Wait until a file has finished being written before reloading it,
    // so the browser never picks up a half-saved file (which shows as a white page).
    watch: { awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 50 } },
  },
  test: {
    environment: 'jsdom',
  },
});
