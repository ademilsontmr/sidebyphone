import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://sidebyphone.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
