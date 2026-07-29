import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import { SITE } from './src/config';

export default defineConfig({
  site: SITE.url,
  output: 'static',
  markdown: {
    shikiConfig: {
      // Two themes, and `defaultColor: false` so Shiki emits `--shiki-light`
      // and `--shiki-dark` custom properties instead of hard-coding one
      // theme's colours. `global.css` picks between them with
      // prefers-color-scheme, which keeps code blocks on the same
      // no-JavaScript path as the rest of the site.
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      /*
       * The site links to `/blog`, and BaseHead emits `/blog` as the canonical
       * URL, but the sitemap defaults to the trailing-slash form. Left alone
       * that advertises `/blog/` while every other signal says `/blog`, so
       * strip the slash here — except on the root, where `https://host/` is
       * the correct form.
       */
      serialize: (item) => ({
        ...item,
        url: item.url.replace(/(?<!\/)\/$/, ''),
      }),
    }),
  ],
});
