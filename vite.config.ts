import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// `base: './'` keeps every asset path relative, so the same build works when the
// page is opened straight from disk and when it is served from a GitHub Pages
// sub-path (https://<user>.github.io/<repo>/).
export default defineConfig({
  base: './',
  plugins: [react()],
  // iOS Safari is a target, so do not ship syntax or CSS only the newest
  // engines parse. safari15 covers every iPhone that can run the current iOS.
  build: {
    target: 'safari15',
    cssTarget: 'safari15',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
