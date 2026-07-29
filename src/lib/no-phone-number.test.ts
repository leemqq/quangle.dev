/**
 * Guards Quang's phone number against reaching the site's markup.
 *
 * SCOPE, and why it is what it is:
 *
 * The owner decided to publish his résumé PDF verbatim at
 * `public/quang-le-cv.pdf`, phone number included, with the privacy consequence
 * explained and accepted. That one asset is therefore an explicit, named
 * exemption below — not a hole in the guard.
 *
 * Everything else is still checked, in two passes:
 *
 *   1. Authored sources under `src/`, `public/` and `scripts/` — so the number
 *      cannot be typed into a page, a data module, or even a comment.
 *      `scripts/` counts because `scripts/og-image.html` is rasterised into the
 *      published OG image, where a number would ship as pixels.
 *   2. Every rendered `.html` file in `dist/` — the actual bytes a visitor
 *      receives. This is the pass that matters, and it is why `npm run verify`
 *      builds before it tests.
 *
 * Adding another binary asset to the exemption list is a deliberate act that
 * should come with the same explicit decision.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative as relativePath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

/**
 * Deliberately published by the owner, phone number and all. Never scanned, and
 * never silently extended: one entry, one decision.
 */
const PUBLISHED_WITH_PHONE_NUMBER = ['public/quang-le-cv.pdf'];

const AUTHORED_DIRS = ['src', 'public', 'scripts'];

/** Text formats worth scanning. Binary assets are covered by the list above. */
const SEARCHABLE_EXTENSIONS = new Set([
  '.astro',
  '.ts',
  '.js',
  '.mjs',
  '.md',
  '.mdx',
  '.css',
  '.json',
  '.svg',
  '.txt',
  '.html',
  '.xml',
]);

/**
 * ISO dates are legitimate content (frontmatter, `<time datetime>`, test
 * fixtures) and would otherwise read as a grouped 8-digit number, so they come
 * out before matching.
 */
const ISO_DATE = /(?<!\d)\d{4}-\d{2}-\d{2}(?:T[\d:.]+Z?)?/g;

const PHONE_PATTERNS: ReadonlyArray<{ pattern: RegExp; label: string }> = [
  { pattern: /tel:/i, label: 'a tel: URI' },
  // `+47 123 45 678`, `+84-90-123-4567`: an international prefix followed by
  // 7 to 14 more digits, however they are grouped.
  { pattern: /\+\d(?:[\s().-]*\d){6,14}/, label: 'an international-prefixed number' },
  // A bare 8-to-15-digit run, e.g. `98765432`.
  { pattern: /(?<!\d)\d{8,15}(?!\d)/, label: 'an unbroken run of 8 or more digits' },
  // `123-456-7890`, `555.123.4567`: three or more groups of 2-4 digits joined
  // by dashes or dots. Version strings like `7.1.5` have single-digit groups
  // and do not match.
  {
    pattern: /(?<![\d.])\d{2,4}[-.]\d{2,4}[-.]\d{2,4}(?![\d.])/,
    label: 'a dash- or dot-grouped number',
  },
];

/**
 * This file is the other exemption: it has to contain phone-shaped strings — the
 * patterns themselves and the fixtures at the bottom — to do its job.
 */
const SELF = relativePath(ROOT, fileURLToPath(import.meta.url));

function walk(dir: string, keep: (file: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full, keep);
    return keep(full) ? [full] : [];
  });
}

const isSearchableText = (file: string) => SEARCHABLE_EXTENSIONS.has(extname(file));
const isHtml = (file: string) => extname(file) === '.html';

const exempt = new Set([SELF, ...PUBLISHED_WITH_PHONE_NUMBER]);

const authoredFiles = AUTHORED_DIRS.flatMap((dir) => walk(join(ROOT, dir), isSearchableText))
  .map((file) => relativePath(ROOT, file))
  .filter((file) => !exempt.has(file));

const DIST = join(ROOT, 'dist');
const distBuilt = existsSync(DIST);
const renderedFiles = walk(DIST, isHtml).map((file) => relativePath(ROOT, file));

function findPhoneNumber(file: string): string | null {
  const lines = readFileSync(join(ROOT, file), 'utf8').split('\n');
  for (const [index, line] of lines.entries()) {
    const scrubbed = line.replace(ISO_DATE, '');
    for (const { pattern, label } of PHONE_PATTERNS) {
      if (pattern.test(scrubbed)) {
        return `${file}:${index + 1} looks like it contains ${label}: ${line.trim().slice(0, 200)}`;
      }
    }
  }
  return null;
}

describe('the published PDF exemption', () => {
  it('names exactly one file, and that file exists', () => {
    expect(PUBLISHED_WITH_PHONE_NUMBER).toEqual(['public/quang-le-cv.pdf']);
    expect(existsSync(join(ROOT, 'public/quang-le-cv.pdf'))).toBe(true);
  });

  it('does not exempt anything that could be rendered as markup', () => {
    for (const file of PUBLISHED_WITH_PHONE_NUMBER) {
      expect(SEARCHABLE_EXTENSIONS.has(extname(file))).toBe(false);
    }
  });
});

describe('authored sources', () => {
  it('found files to check (so a broken walker cannot pass silently)', () => {
    expect(authoredFiles.length).toBeGreaterThan(10);
  });

  it.each(authoredFiles)('%s contains no phone number', (file) => {
    expect(findPhoneNumber(file)).toBeNull();
  });
});

describe.skipIf(!distBuilt)('rendered HTML in dist/', () => {
  it('found pages to check', () => {
    expect(renderedFiles.length).toBeGreaterThan(0);
  });

  it.each(renderedFiles)('%s contains no phone number', (file) => {
    expect(findPhoneNumber(file)).toBeNull();
  });
});

describe('the detector itself', () => {
  const detect = (text: string) =>
    PHONE_PATTERNS.some(({ pattern }) => pattern.test(text.replace(ISO_DATE, '')));

  it.each([
    '+47 123 45 678',
    '+84-90-123-4567',
    '+4712345678',
    'tel:+4712345678',
    '98765432',
    '123-456-7890',
    '555.123.4567',
  ])('flags %s', (candidate) => {
    expect(detect(candidate)).toBe(true);
  });

  it.each([
    'publishDate: 2026-07-29',
    "new Date('2026-07-29T13:45:12Z')",
    "const older = post('older', '2026-01-10');",
    '<svg viewBox="0 0 64 64">',
    'astro@^7.1.5',
    '0.03928',
    'og:image:width content="1200"',
    'improving page load speed by 400%',
    'GPA 3.5 / 4',
    '--sp-1: 0.25rem;',
    'color: #1552b8;',
  ])('leaves %s alone', (candidate) => {
    expect(detect(candidate)).toBe(false);
  });
});
