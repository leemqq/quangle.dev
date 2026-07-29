/**
 * The CV page's PDF link is conditional on the file existing on disk, and that
 * check reads the filesystem at build time. It is therefore the kind of logic
 * that can fail silently: get the path wrong and the page simply renders without
 * a link, with no error anywhere.
 *
 * That happened once — the path was resolved from `import.meta.url`, which points
 * into a bundled chunk during `astro build` rather than at `src/pages/`. These
 * assertions run against the built HTML so the same mistake cannot come back
 * unnoticed.
 *
 * Requires `dist/`, so `npm run verify` builds before it tests.
 *
 * Lives in `src/lib/` rather than next to the page: everything under
 * `src/pages/` is a route, so a test file there builds as an endpoint.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// `fileURLToPath`, not `.pathname`: the latter stays percent-encoded, so a
// checkout path containing a space would resolve to nothing and `skipIf` would
// delete every assertion below with a green run.
const ROOT = fileURLToPath(new URL('../../', import.meta.url));

const PDF = join(ROOT, 'public/quang-le-cv.pdf');
const RENDERED_CV = join(ROOT, 'dist/cv/index.html');

const pdfCommitted = existsSync(PDF);

describe.skipIf(!existsSync(RENDERED_CV))('rendered CV page', () => {
  const html = () => readFileSync(RENDERED_CV, 'utf8');

  it.skipIf(!pdfCommitted)('links to the PDF that is committed in public/', () => {
    expect(html()).toContain('href="/quang-le-cv.pdf"');
  });

  it.skipIf(!pdfCommitted)('marks the link as a download and labels it as a PDF', () => {
    const rendered = html();
    expect(rendered).toMatch(/<a href="\/quang-le-cv\.pdf"[^>]*\bdownload\b/);
    expect(rendered).toMatch(/PDF, \d+ KB/);
  });

  it.skipIf(pdfCommitted)('renders no download link when no PDF is committed', () => {
    expect(html()).not.toContain('quang-le-cv.pdf');
  });
});
