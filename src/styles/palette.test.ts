/**
 * Guards WCAG AA contrast for the palette in `global.css`.
 *
 * The colours are read out of the stylesheet rather than duplicated here, so
 * editing a custom property is what this test reacts to. Both themes are
 * checked, because a dark variant is easy to ship one shade too dim.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { contrast } from '../lib/contrast';

const CSS = readFileSync(new URL('./global.css', import.meta.url), 'utf8');

/**
 * Pulls the custom properties out of one `:root` block. The light theme is the
 * first block in the file; the dark theme is the one nested in the
 * `prefers-color-scheme: dark` media query.
 */
function readTheme(scheme: 'light' | 'dark'): Record<string, string> {
  const source =
    scheme === 'light'
      ? CSS.slice(0, CSS.indexOf('@media (prefers-color-scheme: dark)'))
      : CSS.slice(CSS.indexOf('@media (prefers-color-scheme: dark)'));

  const declarations = source.matchAll(/(--c-[a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi);
  return Object.fromEntries([...declarations].map((m) => [m[1] as string, m[2] as string]));
}

const THEMES = {
  light: readTheme('light'),
  dark: readTheme('dark'),
} as const;

// Foreground/background pairs the site actually renders, with the minimum ratio
// each one has to clear. 4.5 is AA for body text; 3.0 is AA for non-text UI
// (borders, focus rings) and large text.
const PAIRS: ReadonlyArray<{ fg: string; bg: string; min: number; what: string }> = [
  { fg: '--c-text', bg: '--c-bg', min: 4.5, what: 'body text on page' },
  { fg: '--c-text-muted', bg: '--c-bg', min: 4.5, what: 'muted text on page' },
  { fg: '--c-accent', bg: '--c-bg', min: 4.5, what: 'link on page' },
  { fg: '--c-accent-strong', bg: '--c-bg', min: 4.5, what: 'hovered link on page' },
  { fg: '--c-text', bg: '--c-surface', min: 4.5, what: 'text on surface (code, chips)' },
  { fg: '--c-text-muted', bg: '--c-surface', min: 4.5, what: 'muted text on surface' },
  { fg: '--c-accent', bg: '--c-surface', min: 4.5, what: 'link on surface' },
  { fg: '--c-focus', bg: '--c-bg', min: 3, what: 'focus ring against page' },
];

describe.each(['light', 'dark'] as const)('%s theme', (scheme) => {
  const theme = THEMES[scheme];

  it('defines every colour the site uses', () => {
    const required = new Set(PAIRS.flatMap((pair) => [pair.fg, pair.bg]));
    for (const token of required) {
      expect(theme[token], `${token} missing from ${scheme} theme`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it.each(PAIRS)('meets AA: $what (>= $min:1)', ({ fg, bg, min, what }) => {
    const ratio = contrast(theme[fg] as string, theme[bg] as string);
    expect(ratio, `${what} in ${scheme} theme was ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
      min,
    );
  });
});

describe('contrast()', () => {
  it('matches the WCAG reference extremes', () => {
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 2);
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  it('is symmetric', () => {
    expect(contrast('#1552b8', '#fdfdfc')).toBeCloseTo(contrast('#fdfdfc', '#1552b8'), 10);
  });
});
