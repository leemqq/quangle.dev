/**
 * Quang's phone number is on his résumé and must never reach the website — not
 * in a page, not in structured data, not in a source comment. This test walks
 * every authored file and fails on anything phone-shaped.
 *
 * It is a guard, not a formality: the CV page is exactly the sort of page where
 * a well-meaning future edit adds one.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative as relativePath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

const SEARCH_DIRS = ['src', 'public'];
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

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return SEARCHABLE_EXTENSIONS.has(extname(full)) ? [full] : [];
  });
}

/**
 * This file is the only exemption: it has to contain phone-shaped strings — the
 * patterns themselves and the fixtures below — to do its job.
 */
const SELF = relativePath(ROOT, fileURLToPath(import.meta.url));

const files = SEARCH_DIRS.flatMap((dir) => walk(join(ROOT, dir)))
  .map((file) => relativePath(ROOT, file))
  .filter((file) => file !== SELF);

describe('authored content', () => {
  it('found files to check (so a broken walker cannot pass silently)', () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(files)('%s contains no phone number', (file) => {
    const lines = readFileSync(join(ROOT, file), 'utf8').split('\n');

    for (const [index, line] of lines.entries()) {
      const scrubbed = line.replace(ISO_DATE, '');
      for (const { pattern, label } of PHONE_PATTERNS) {
        expect(
          pattern.test(scrubbed),
          `${file}:${index + 1} looks like it contains ${label}: ${line.trim()}`,
        ).toBe(false);
      }
    }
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
