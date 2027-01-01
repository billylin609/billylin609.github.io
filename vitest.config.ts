/// <reference types="vitest/config" />
// Unit tests run on Astro's own Vite config, so imports resolve exactly as
// they do in the site. See docs/detailed-design/site-wide/README.md §7.
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    include: ['tests/unit/**/*.test.ts', 'src/**/*.test.ts'],
  },
});
