/// <reference types="vitest/config" />
// Checks on the built site in dist/. Run after `npm run build`.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/dist/**/*.test.ts'],
  },
});
