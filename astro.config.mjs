import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://techbyss.pages.dev',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
