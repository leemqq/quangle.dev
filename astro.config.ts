import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import { SITE } from './src/config';

export default defineConfig({
  site: SITE.url,
  output: 'static',
  markdown: {
    shikiConfig: {
      /*
       * Two themes, and `defaultColor: false` so Shiki emits `--shiki-light`
       * and `--shiki-dark` custom properties instead of hard-coding one
       * theme's colours. `global.css` picks between them with
       * prefers-color-scheme, which keeps code blocks on the same
       * no-JavaScript path as the rest of the site.
       *
       * The `-default` pair specifically: every syntax token colour in both
       * clears WCAG AA against the theme's own background. The older
       * `github-light`/`github-dark` pair does not — `github-dark` renders
       * comments at 3.05:1 and `github-light` renders `variable` at 3.49:1.
       * Three scopes in each `-default` theme are excluded from that claim
       * because the theme pairs them with a background of their own; no bundled
       * grammar reaches them. See `src/styles/code-contrast.test.ts`.
       */
      themes: { light: 'github-light-default', dark: 'github-dark-default' },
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
       * the correct form and the only one a URL can serialize to anyway.
       */
      serialize: (item) => ({
        ...item,
        url: new URL(item.url).pathname === '/' ? item.url : item.url.replace(/\/$/, ''),
      }),
    }),
  ],
});
