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
 *   1. The stylesheet must let each theme supply its own background — on the
 *      token spans as well as the `<pre>`, since an `ansi` block gives its
 *      tokens backgrounds of their own. Checked by reading `global.css`.
 *   2. The theme pair must clear AA on whichever background a token actually
 *      renders against, not just for the tokens some post happens to use.
 *      Checked by pinning the pair in `astro.config.ts` to the two themes
 *      audited scope-by-scope, plus a sweep over the colours rendered into
 *      `dist/`.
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
 * Every syntax token colour in these two clears AA against the theme's own
 * background. The older `github-light`/`github-dark` pair does not:
 * `github-dark` renders comments at 3.05:1 and `github-light` renders
 * `variable` at 3.49:1. Swapping in a theme that has not been audited the same
 * way should fail here.
 *
 * The audit excludes the scopes each `-default` theme pairs with a background of
 * its own — `carriage-return` and `markup.ignored`/`markup.untracked`. No
 * bundled grammar emits them (Shiki normalises CRLF before tokenising), and the
 * `dist/` sweep below would catch one if a future post managed to.
 */
const AUDITED_THEMES = { light: 'github-light-default', dark: 'github-dark-default' };

/**
 * Every `.astro-code` rule in the stylesheet, as its individual selectors and its
 * body. Parsed rather than matched as text so these assertions pin the wiring and
 * not the formatting: reordering the selectors or splitting them into rules of
 * their own has to keep passing.
 */
const CODE_RULES = [...CSS.matchAll(/(\.astro-code\b[^{}]*)\{([^{}]*)\}/g)].map((match) => ({
  selectors: (match[1] as string).split(',').map((part) => part.trim()),
  body: match[2] as string,
}));

/** Selectors that take their background from the theme, for one colour scheme. */
function selectorsUsingThemeBackground(scheme: 'light' | 'dark'): string[] {
  const declaration = new RegExp(`background-color:\\s*var\\(\\s*--shiki-${scheme}-bg\\s*\\)`);
  return CODE_RULES.filter((rule) => declaration.test(rule.body)).flatMap((rule) => rule.selectors);
}

describe('the code-block background', () => {
  it('parsed the stylesheet (so a broken parse cannot pass silently)', () => {
    expect(CODE_RULES.length).toBeGreaterThan(0);
    expect(CODE_RULES.flatMap((rule) => rule.selectors)).toContain('.astro-code');
  });

  it.each(['light', 'dark'] as const)('gives the %s block its theme background', (scheme) => {
    expect(selectorsUsingThemeBackground(scheme)).toContain('.astro-code');
  });

  /**
   * Only `ansi` tokens carry a background of their own, and they are the case
   * that matters: an ANSI foreground painted on the code background instead of
   * the one it was paired with can be white on white.
   */
  it.each(['light', 'dark'] as const)('gives %s token spans their theme background', (scheme) => {
    const spanSelectors = selectorsUsingThemeBackground(scheme).filter((selector) =>
      /\.astro-code\s+span\b/.test(selector),
    );
    expect(spanSelectors, `no span selector reads --shiki-${scheme}-bg`).not.toEqual([]);
  });

  it('is not overridden on .astro-code', () => {
    for (const { body } of CODE_RULES) {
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
  /** Each token's colour paired with the background it actually renders on. */
  tokens: ReadonlyArray<{ color: string; background: string }>;
}

const HEX = '#[0-9a-fA-F]{3,6}';

/**
 * Pulls each highlighted block out of the built HTML, per theme. A token span
 * that declares its own `--shiki-*-bg` is measured against that; otherwise it
 * inherits the block's, exactly as the stylesheet resolves it.
 */
function renderedBlocks(): RenderedBlock[] {
  const DIST = join(ROOT, 'dist');
  const blocks: RenderedBlock[] = [];

  for (const path of walk(DIST)) {
    const html = readFileSync(path, 'utf8');
    const file = path.slice(ROOT.length);

    for (const match of html.matchAll(/<pre class="astro-code[\s\S]*?<\/pre>/g)) {
      const block = match[0];
      const spans = [...block.matchAll(/<span style="([^"]*)"/g)].map((span) => span[1] as string);

      for (const scheme of ['light', 'dark'] as const) {
        const blockBackground = new RegExp(`--shiki-${scheme}-bg:\\s*(${HEX})`).exec(block)?.[1];
        if (!blockBackground) continue;

        const seen = new Map<string, { color: string; background: string }>();
        for (const style of spans) {
          const color = new RegExp(`--shiki-${scheme}:\\s*(${HEX})`).exec(style)?.[1];
          if (!color) continue;
          const background =
            new RegExp(`--shiki-${scheme}-bg:\\s*(${HEX})`).exec(style)?.[1] ?? blockBackground;
          seen.set(`${color} on ${background}`, { color, background });
        }

        blocks.push({ file, scheme, background: blockBackground, tokens: [...seen.values()] });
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
      ).toBeGreaterThan(0);
    }
    // Corpus-level, not per-block: a short snippet is legitimate, a parser that
    // finds almost nothing is not.
    const total = BLOCKS.reduce((count, block) => count + block.tokens.length, 0);
    expect(total).toBeGreaterThan(6);
  });

  it.each(BLOCKS)('$file: every $scheme token meets AA on its own background', ({ tokens }) => {
    for (const { color, background } of tokens) {
      const ratio = contrast(color, background);
      expect(ratio, `${color} on ${background} was ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
        MIN_RATIO,
      );
    }
  });
});
