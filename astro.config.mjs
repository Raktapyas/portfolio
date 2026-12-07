import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://raktapyas.github.io',
  base: '/portfolio',
  compressHTML: true,
  build: { assets: 'assets' },
});
