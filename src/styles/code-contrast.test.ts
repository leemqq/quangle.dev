/**
 * Guards WCAG AA contrast inside code blocks, which `palette.test.ts` cannot
 * reach: the colours are Shiki's, not the site's custom properties.
 *
 * This exists because of a real regression. `.astro-code`'s background was
 * forced to `--c-surface` with `!important`, overriding the background each
 * Shiki theme's token colours were tuned against. That dropped comment tokens
 * to 4.33:1 in light theme, under the 4.5:1 needed at the 15px code blocks
 * render at — and nothing caught it, because the one committed post had no
 * comment line in its snippet.
 *
 * So there are two halves, and both matter:
 *
 *   1. The stylesheet must let each theme supply its own background. Checked by
 *      reading `global.css`.
 *   2. The theme pair must clear AA on that background for *every* token, not
 *      just the tokens some post happens to use. Checked by pinning the pair in
 *      `astro.config.ts` to the two themes audited token-by-token, plus a sweep
 *      over the colours actually rendered into `dist/`.
 *
 * The `dist/` sweep requires a build, so `npm run verify` builds before it
 * tests.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { contrast } from '../lib/contrast';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

const CSS = readFileSync(join(ROOT, 'src/styles/global.css'), 'utf8');
const ASTRO_CONFIG = readFileSync(join(ROOT, 'astro.config.ts'), 'utf8');

/** AA for normal-size text. Code renders at `--fs-sm` (15px), so 3:1 does not apply. */
const MIN_RATIO = 4.5;

/**
 * Every token colour in these two clears AA against the theme's own background.
 * The older `github-light`/`github-dark` pair does not: `github-dark` renders
 * comments at 3.05:1 and `github-light` renders `variable` at 3.49:1. Swapping
 * in a theme that has not been audited the same way should fail here.
 */
const AUDITED_THEMES = { light: 'github-light-default', dark: 'github-dark-default' };

describe('the code-block background', () => {
  it('comes from the theme, not from the site palette', () => {
    expect(CSS).toContain('background-color: var(--shiki-light-bg)');
    expect(CSS).toContain('background-color: var(--shiki-dark-bg)');
  });

  it('is not overridden on .astro-code', () => {
    const rules = [...CSS.matchAll(/\.astro-code\b[^{]*\{([^}]*)\}/g)].map((match) => match[1]);
    expect(rules.length).toBeGreaterThan(0);
    for (const body of rules) {
      expect(body).not.toMatch(/background[^;]*var\(--c-/);
      expect(body).not.toMatch(/background[^;]*!important/);
    }
  });
});

describe('the Shiki theme pair', () => {
  it.each(Object.entries(AUDITED_THEMES))('uses the audited %s theme', (_scheme, theme) => {
    expect(ASTRO_CONFIG).toContain(`'${theme}'`);
  });

  it('does not fall back to the un-audited github-light/github-dark pair', () => {
    expect(ASTRO_CONFIG).not.toMatch(/'github-(light|dark)'/);
  });
});

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return extname(full) === '.html' ? [full] : [];
  });
}

interface RenderedBlock {
  file: string;
  scheme: 'light' | 'dark';
  background: string;
  tokens: string[];
}

const HEX = '#[0-9a-fA-F]{3,6}';

/**
 * Pulls each highlighted block out of the built HTML: the background Shiki
 * declared for it, and every token colour inside it, per theme.
 */
function renderedBlocks(): RenderedBlock[] {
  const DIST = join(ROOT, 'dist');
  const blocks: RenderedBlock[] = [];

  for (const path of walk(DIST)) {
    const html = readFileSync(path, 'utf8');
    const file = path.slice(ROOT.length);

    for (const match of html.matchAll(/<pre class="astro-code[\s\S]*?<\/pre>/g)) {
      const block = match[0];
      for (const scheme of ['light', 'dark'] as const) {
        const background = new RegExp(`--shiki-${scheme}-bg:\\s*(${HEX})`).exec(block)?.[1];
        if (!background) continue;
        const tokens = [...block.matchAll(new RegExp(`--shiki-${scheme}:\\s*(${HEX})`, 'g'))].map(
          (token) => token[1] as string,
        );
        blocks.push({ file, scheme, background, tokens: [...new Set(tokens)] });
      }
    }
  }

  return blocks;
}

const BLOCKS = renderedBlocks();

describe.skipIf(!existsSync(join(ROOT, 'dist')))('rendered code blocks in dist/', () => {
  it('found blocks to check, in both themes (so a parse failure cannot pass silently)', () => {
    expect(BLOCKS.length).toBeGreaterThan(0);
    expect(new Set(BLOCKS.map((block) => block.scheme))).toEqual(new Set(['light', 'dark']));
    for (const block of BLOCKS) {
      expect(
        block.tokens.length,
        `${block.file} (${block.scheme}) yielded no tokens`,
      ).toBeGreaterThan(3);
    }
  });

  it.each(BLOCKS)(
    '$file: every $scheme token meets AA on $background',
    ({ background, tokens }) => {
      for (const token of tokens) {
        const ratio = contrast(token, background);
        expect(ratio, `${token} on ${background} was ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
          MIN_RATIO,
        );
      }
    },
  );
});
