import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://highphidelity.com',
  output: 'static',
  integrations: [mdx()],
  build: {
    format: 'directory',
  },
});
