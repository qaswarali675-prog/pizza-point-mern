import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 120000,
    hookTimeout: 180000,
    setupFiles: ['./tests/setup.js'],
  },
});
